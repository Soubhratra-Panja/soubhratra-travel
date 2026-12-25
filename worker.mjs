export default {async fetch(req,env){
 const u=new URL(req.url), db=env.DB, json=(v,status=200)=>Response.json(v,{status,headers:{"Cache-Control":"no-store"}})
 if(!u.pathname.startsWith('/api/'))return env.ASSETS.fetch(req)
 try{
 if(!db)return json('Database unavailable',503)
 await db.prepare('CREATE TABLE IF NOT EXISTS posts(id INTEGER PRIMARY KEY,place TEXT,state TEXT,plan TEXT,cost INTEGER,pic TEXT,live INTEGER DEFAULT 0,ip TEXT,created INTEGER);').run()
 if(u.pathname==='/api/posts'&&req.method==='GET'){
 const before=Number(u.searchParams.get('before')||Number.MAX_SAFE_INTEGER)
 return json({donate:/^https:\/\//.test(env.DONATE_URL)?env.DONATE_URL:null,posts:(await db.prepare('SELECT id,place,state,plan,cost FROM posts WHERE live=1 AND id<? ORDER BY id DESC LIMIT 24').bind(before).all()).results})
 }
 if(/^\/api\/photo\/\d+$/.test(u.pathname)){
 const row=await db.prepare('SELECT pic FROM posts WHERE live=1 AND id=?').bind(Number(u.pathname.split('/').pop())).first()
 if(row)return new Response(Uint8Array.from(atob(row.pic),c=>c.charCodeAt(0)),{headers:{'Content-Type':'image/jpeg','X-Content-Type-Options':'nosniff','Cache-Control':'public,max-age=600'}})
 }
 if(req.method==='POST'&&u.pathname==='/api/posts'){
 if(req.headers.get('content-type')!=='application/json'||!(Number(req.headers.get('content-length'))<=850000))return json('File too large',413)
 const {place,state,plan,cost,pic}=await req.json()
 if(![place,state,plan].every((s,i)=>typeof s==='string'&&s.trim()&&s.length<=[60,55,800][i])||!Number.isInteger(cost)||cost<1||cost>999999||typeof pic!=='string'||pic.length>800000||pic.length<128||!pic.startsWith('/9j/')||!atob(pic).endsWith('\xff\xd9'))return json('Check the trip details and JPEG.',400)
 const now=Date.now(),ip=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode((req.headers.get('cf-connecting-ip')||'local')+Math.floor(now/86400000))))).join('-')
 const r=await db.prepare('INSERT INTO posts(place,state,plan,cost,pic,ip,created) SELECT ?,?,?,?,?,?,? WHERE (SELECT count(*) FROM posts WHERE ip=?)<5 AND (SELECT count(*) FROM posts WHERE live=0)<100').bind(place.trim(),state.trim(),plan.trim(),cost,pic,ip,now,ip).run()
 return r.meta.changes?json('Sent for review. Thanks for sharing!',201):json('Upload limit reached. Try later.',429)
 }
 return json('Missing',404)
 }catch{return json('Unable to process request.',400)}
}}

