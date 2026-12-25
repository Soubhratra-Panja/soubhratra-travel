import {DatabaseSync} from 'node:sqlite'
import {writeFileSync,mkdirSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
const [mode,action,id]=process.argv.slice(2)
if(!['local','remote'].includes(mode)||!['list','view','approve','delete'].includes(action)||(action!=='list'&&!/^\d+$/.test(id)))throw Error('Usage: node review.mjs local|remote list|view|approve|delete [id]')
const sql={list:'SELECT id,place,state,cost,live FROM posts ORDER BY id DESC LIMIT 100',view:'SELECT plan,pic FROM posts WHERE id='+id,approve:'UPDATE posts SET live=1 WHERE id='+id,delete:'DELETE FROM posts WHERE id='+id}[action]
const rows=mode==='local'?new DatabaseSync('local.sqlite').prepare(sql).all():JSON.parse(execFileSync('node',['node_modules/wrangler/bin/wrangler.js','d1','execute','soubhratra-travel','--remote','--json','--command',sql],{encoding:'utf8',maxBuffer:4000000}))[0].results
if(action==='view'&&rows.length){mkdirSync('review',{recursive:true});writeFileSync('review/'+id+'.jpg',Buffer.from(rows[0].pic,'base64'));console.log(JSON.stringify(rows[0].plan),'review/'+id+'.jpg')}
else console.table(rows)
