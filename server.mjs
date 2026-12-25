import {DatabaseSync} from 'node:sqlite'
import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import app from './worker.mjs'
const file = name => readFileSync(join(import.meta.dirname, name))

function databaseAdapter(db) {
  return {
    prepare(sql) {
      const statement = db.prepare(sql)
      function bind(...values) {
        return {
          all: () => ({results: statement.all(...values)}),
          first: () => statement.get(...values),
          run: () => ({meta: statement.run(...values)})
        }
      }
      return {bind, ...bind()}
    }
  }
}

const ASSETS={fetch(req){let p=new URL(req.url).pathname.slice(1)||'index.html'
if(!/^(index\.html|style\.css|app\.js|budget\.js|\d+\.jpg)$/.test(p))return new Response(null,{status:404})
return new Response(file('public/'+p),{headers:{'Content-Type':({html:'text/html; charset=utf-8',js:'text/javascript',css:'text/css',jpg:'image/jpeg'})[p.split('.').pop()]}})}}

export function createTravelServer(database = join(import.meta.dirname, 'local.sqlite')) {
  const db = new DatabaseSync(database)
  db.exec(file('schema.sql').toString('utf8'))
  const DB = databaseAdapter(db)
  const server = createServer(async (req, res) => {
    try {
      const chunks = []
      let size = 0
      for await (const chunk of req) {
        size += chunk.length
        if (size > 850000) return res.writeHead(413).end()
        chunks.push(chunk)
      }
      const request = new Request('http://localhost' + req.url, {
        method: req.method, headers: req.headers, body: size ? Buffer.concat(chunks) : undefined
      })
      const response = await app.fetch(request, {DB, ASSETS, DONATE_URL: process.env.DONATE_URL})
      res.writeHead(response.status, Object.fromEntries(response.headers))
      res.end(Buffer.from(await response.arrayBuffer()))
    } catch {
      res.writeHead(400).end()
    }
  })
  server.once('close', () => db.close())
  return server
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  createTravelServer().listen(Number(process.env.PORT || 8787), '127.0.0.1')
}
