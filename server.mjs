import {DatabaseSync} from 'node:sqlite'
import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import {webcrypto} from 'node:crypto'
import app from './worker.mjs'
process.chdir(import.meta.dirname)
const db=new DatabaseSync('local.sqlite')
db.exec(readFileSync('schema.sql','utf8'))
const DB={prepare(sql){let q=db.prepare(sql);return {bind(...a){return {all:()=>({results:q.all(...a)}),first:()=>q.get(...a),run:()=>({meta:q.run(...a)})}}}}}
const ASSETS={fetch(req){let p=new URL(req.url).pathname.slice(1)||'index.html'
if(!/^(index.html|style.css|app.js|\d+\.jpg)$/.test(p))return new Response(null,{status:404})
return new Response(readFileSync('public/'+p),{headers:{'Content-Type':({html:'text/html; charset=utf-8',js:'text/javascript',css:'text/css',jpg:'image/jpeg'})[p.split('.').pop()]}})}}
createServer(async(req,res)=>{try{
let data=[],n=0
for await(const b of req){if((n+=b.length)>850000){res.writeHead(413).end();return}data.push(b)}
const r=await app.fetch(new Request('http://localhost'+req.url,{method:req.method,headers:req.headers,body:n?Buffer.concat(data):undefined}),{DB,ASSETS,DONATE_URL:process.env.DONATE_URL})
res.writeHead(r.status,Object.fromEntries(r.headers));res.end(Buffer.from(await r.arrayBuffer()))
}catch{res.writeHead(400).end()}}).listen(Number(process.env.PORT||8787),'127.0.0.1')
