const $=id=>document.getElementById(id), dialog=$('modal'),detail=$('detail'),upload=$('upload'),grid=$('grid'),q=$('query'),budget=$('budget'),nav=document.querySelector('nav')
const trips=[
[0,'Jaipur','Rajasthan','Heritage','Catch the morning light at Hawa Mahal. Walk through the old city bazaars and split a thali for lunch. End with chai near the palace.',450,300,150,200],
[2,'South Goa','Goa','Beaches','Start barefoot on Palolem Beach. Grab a fish or veg thali, take a local bus to Agonda and stay for sunset.',650,450,200,0],
[8,'Manali','Himachal Pradesh','Mountains','Walk through the cedar trees around Hadimba Temple, eat momos in Old Manali and spend the afternoon by the Beas.',550,350,200,100],
[3,'Alappuzha','Kerala','Nature','Skip the private houseboat. Take a local backwater ferry, stop for a Kerala meals plate and head to the beach before sunset.',500,300,150,50],
[1,'Agra','Uttar Pradesh','Heritage','Visit the Taj Mahal early on a non-Friday. Try bedai for breakfast, then explore Agra Fort and finish with petha.',450,300,150,300],
[4,'New Delhi','Delhi','Cities','Ride the metro to Central Secretariat near India Gate. Walk Kartavya Path, then head to Chandni Chowk for chaat.',500,300,150,0],
[7,'Amer','Rajasthan','Heritage','Take a bus from Jaipur, explore the courtyards of Amber Fort and pause by Maota Lake. Save room for a kachori.',400,250,150,200]
].map(([id,place,state,tag,plan,a,b,c,d])=>({place,state,tag,plan:plan+'\n\nStay ₹'+a+'  ·  Food ₹'+b+'\nLocal travel ₹'+c+'  ·  Activities ₹'+d,cost:a+b+c+d,img:id+'.jpg'}))
let filter='All trips',donate,before=''
const money=n=>'₹'+n.toLocaleString('en-IN')
function el(tag,value,parent){const x=document.createElement(tag);x.textContent=value;parent.append(x);return x}
function openBox(form=false){detail.replaceChildren();upload.hidden=!form;dialog.showModal();dialog.scrollTop=0}
const group = {travellers: 2, total: 6000}

function addBudget(cost) {
  const panel = el('fieldset', '', detail)
  panel.className = 'stay-budget'
  el('legend', 'How long can we stay?', panel)
  const inputs = el('div', '', panel)
  function field(name, value, min, max) {
    const label = el('label', name, inputs)
    const input = el('input', '', label)
    Object.assign(input, {type: 'number', value, min, max, step: 1, required: true})
    input.addEventListener('input', update)
    return input
  }
  const travellers = field('Travellers', group.travellers, 1, 50)
  const total = field('Group budget (₹)', group.total, 0, 100000000)
  const result = el('output', '', panel)
  result.setAttribute('aria-live', 'polite')
  el('small', 'Excludes travel to and from the destination.', panel)
  function update() {
    const plan = stayBudget(cost, travellers.valueAsNumber, total.valueAsNumber)
    if (!plan) {
      result.textContent = 'Enter 1–50 travellers and a whole-rupee budget up to ₹10,00,00,000.'
      return
    }
    group.travellers = travellers.valueAsNumber
    group.total = total.valueAsNumber
    const days = plan.days === 1 ? '1 full day' : plan.days + ' full days'
    result.textContent = days + ' at ' + money(plan.perDay) + ' per day for the group. ' +
      money(plan.remainder) + ' left. Add ' + money(plan.nextDay) + ' for one more day.'
  }
  update()
}

function show(t) {
  openBox()
  const img = el('img', '', detail)
  img.src = t.img
  img.alt = t.place
  el('h2', t.place, detail)
  el('strong', money(t.cost) + ' / day', detail)
  el('p', t.state + ' · ' + (t.id ? 'Community trip' : 'Sample budget'), detail)
  el('p', t.plan, detail)
  addBudget(t.cost)
  const a = el('a', 'Find on Google Maps ↗', detail)
  a.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(t.place + ', ' + t.state + ', India')
  a.target = '_blank'
  a.rel = 'noopener'
}
function render(){
 grid.replaceChildren()
 for(const t of trips){
 if((filter!=='All trips'&&filter!==t.tag)||t.cost>+budget.value||!(t.place+' '+t.state).toLowerCase().includes(q.value.trim().toLowerCase()))continue
 const card=el('button','',grid);card.className='card';card.onclick=()=>show(t)
 const img=el('img','',card);img.src=t.img;img.alt=t.place
 el('span',money(t.cost)+' / day',card);el('h3',t.place,card);el('small',t.state+'  ·  '+t.tag,card)
 }
 if(!grid.children.length)el('p','No matching trips yet. Try a wider budget or share yours.',grid)
}
for(const tag of ['All trips','Mountains','Beaches','Heritage','Nature','Cities','Community']){
 const x=el('button',tag,nav);x.className=tag===filter?'active':'';x.onclick=()=>{nav.querySelector('.active').className='';filter=tag;x.className='active';render()}
}
q.oninput=budget.onchange=render
$('search').onsubmit=e=>{e.preventDefault();document.querySelector('article').scrollIntoView({behavior:'smooth'})}
$('feature').onclick=()=>show(trips.find(t=>t.img==='3.jpg'))
$('give').onclick=()=>{if(donate)return window.open(donate,'_blank','noopener');openBox();el('h2','Support Travel',detail);el('p','Donations are coming soon. For now, help another traveller by sharing your trip.',detail)}
$('add').onclick=()=>{upload.querySelector('p:last-child').textContent='';openBox(true)}
$('close').onclick=()=>dialog.close()
async function load(){
 try{const r=await fetch('/api/posts?before='+before);if(!r.ok)throw Error()
 const data=await r.json();donate=data.donate
 const rows=data.posts.map(t=>({...t,img:'/api/photo/'+t.id,tag:'Community'}))
 trips.splice(trips.findIndex(t=>!t.id),0,...rows);before=rows.at(-1)?.id;$('more').hidden=rows.length<24;render()
 }catch{$('status').textContent='Community gallery offline. Start the server to load shared trips.'}
}
$('more').onclick=load;render();load()
upload.onsubmit=async e=>{
 e.preventDefault()
 const [file,place,state,cost,plan,btn]=upload.elements,msg=upload.querySelector('p:last-child')
 btn.disabled=true;msg.textContent='Preparing photo…'
 try{
 const f=file.files[0];if(f.size>15000000)throw Error('Choose a photo under 15 MB.')
 const bitmap=await createImageBitmap(f),canvas=document.createElement('canvas')
 let pic
 for(let size of [1440,1080,800,560]){
 const scale=Math.min(1,size/Math.max(bitmap.width,bitmap.height))
 canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale))
 canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height)
 pic=canvas.toDataURL('image/jpeg',.8).split(',')[1];if(pic.length<=800000)break
 }
 bitmap.close()
 const r=await fetch('/api/posts',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({pic,place:place.value,state:state.value,cost:+cost.value,plan:plan.value})})
 msg.textContent=await r.json();if(r.ok)upload.reset()
 }catch(err){msg.textContent=err.message||'Upload failed. Try another image.'}finally{btn.disabled=false}
}
