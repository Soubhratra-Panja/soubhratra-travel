import test from 'node:test'
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {readFileSync} from 'node:fs'
import {createTravelServer} from './server.mjs'
import {stayBudget} from './public/budget.js'

test('a group can see what one more day would cost', () => {
  assert.deepEqual(stayBudget(1100, 2, 6000), {days: 2, perDay: 2200, remainder: 1600, nextDay: 600})
  assert.equal(stayBudget(1000, 2, 6000).nextDay, 2000)
  assert.equal(stayBudget(1000, 1, 500).days, 0)
})

test('invalid group sizes and amounts are rejected', () => {
  for (const size of [0, -1, 1.5, 51, NaN]) assert.equal(stayBudget(800, size, 1000), null)
  for (const total of [-1, .5, Infinity, 100000001]) assert.equal(stayBudget(800, 2, total), null)
})

async function localSite(t) {
  const server = createTravelServer(':memory:')
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => new Promise(resolve => server.close(resolve)))
  return 'http://127.0.0.1:' + server.address().port
}

test('the local homepage loads the calculator before the gallery', async t => {
  const site = await localSite(t)
  const html = await (await fetch(site)).text()
  assert.match(html, /budget\.js[\s\S]*app\.js/)
  for (const file of ['budget.js', 'app.js', 'style.css', '3.jpg']) {
    assert.equal((await fetch(site + '/' + file)).status, 200)
  }
})

test('the gallery API starts cleanly and accepts a trip for review', async t => {
  const site = await localSite(t)
  const posts = site + '/api/posts'
  const first = await fetch(posts)
  assert.equal(first.status, 200)
  assert.deepEqual((await first.json()).posts, [])
  const pic = readFileSync(new URL('./public/3.jpg', import.meta.url)).toString('base64')
  const submission = await fetch(posts, {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({place: 'Alappuzha', state: 'Kerala', plan: 'Sample day', cost: 1000, pic})
  })
  assert.equal(submission.status, 201)
  assert.deepEqual((await (await fetch(posts)).json()).posts, [])
})
