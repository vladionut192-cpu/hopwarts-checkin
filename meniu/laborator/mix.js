;(()=>{
const $=id=>document.getElementById(id)
const ingredients=[['Hibiscus',343],['Lime',93],['Ienupăr',237],['Mentă',161],['Portocală',26],['Miere',42],['Coriandru',61],['Piper roz',325],['Cardamom',121],['Gin',200],['Rom',31],['Vodcă',260],
 ['Chili',3],['Lavandă',267],['Scorțișoară',23],['Rodie',351],['Anason',35],['Mure',285],['Fagure de aur',43],['Cristal',190],
 ['Cola',21],['Apă',198],['Gheață',188],['Apă tonică',95],['Portocală roșie',3],['Hamei',86],['Malț',41],['Struguri',287],['Stejar',24],['Drojdie',44],['Lămâie',55],['Bule',185]]
const secrets=[
 ['Sărutul dragonului',[0,5,7],'Floare roșie, dulceață din stup și boabe roz.'],
 ['Roua pădurii',[1,2,3],'Citrice verzi, boabe albastre și frunze răcoritoare.'],
 ['Soarele piratului',[4,5,10],'Un citric portocaliu, aurul albinelor și licoarea piraților.'],
 ['Steaua polară',[3,8,11],'Frunze reci, păstăi parfumate și sticla cu fulg.'],
 ['Visul botanistului',[2,6,9],'Boabe de conifer, semințe de coriandru și sticla verde.'],
 ['Luna rubinie',[0,1,8],'O floare roșie, un citric verde și păstăi aromate.'],
 ['Focul solstițiului',[12,14,16],'Un ardei iute, suluri de scoarță și stele parfumate.'],
 ['Bruma violetă',[13,15,17],'Flori mov, un fruct cu rubine și boabe negre de pe rug.'],
 ['Elixirul de la miezul nopții',[18,19,4],'Aur din stupul fermecat, un cristal de gheață și un citric portocaliu.']
]
const menu=[
 ['Felix Felicis',[9,22,23],'Baza de gin, cuburi reci și apă cu bule amărui.','felix-felicis'],
 ['Amortentia',[11,22,24],'Sticla cu fulg, cuburi înghețate și un citric cu pulpă rubinie.','amortentia'],
 ['Polyjuice',[1,10,20],'Licoarea piraților, citrice verzi și băutura brună cu pai.','polyjuice'],
 ['Somnus',[27,28,29],'Ciorchine mov, butoi din lemn și ingredientul care pornește fermentarea.','somnus'],
 ['Veritaserum',[21,25,26],'Apă simplă, conuri verzi și boabe de orz pentru o bere de poveste.','veritaserum'],
 ['Wiggenweld',[27,30,31],'Ciorchine mov, citric galben și perle de aer.','wiggenweld']
]
const recipes=[...secrets,...menu]
const chosen=new Set(),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const token=window.night?.player?.()
const found=new Set()
const registered=new Set(),proof=new Map()
function difficulty(recipe){
 const n=recipes.indexOf(recipe)
 return n===8?3:[6,7,9,10].includes(n)?2:0
}
// Keep unconfirmed brews separate per player and rehearsal, without storing credentials.
const scope=Array.from(token||'').reduce((n,c)=>Math.imul(n^c.charCodeAt(0),16777619)>>>0,2166136261)
const pendingKey='lab-pending-'+(window.night?.demo?'demo':'live')+'-'+(token?scope:'guest')
function savePending(){
 const pending=[...found].filter(r=>!registered.has(r)).map(r=>[recipes.indexOf(r),proof.get(r)])
 try{
  if(pending.length)localStorage.setItem(pendingKey,JSON.stringify(pending))
  else localStorage.removeItem(pendingKey)
 }catch{}
}
function restorePending(){
 try{
  for(const [id,taps] of JSON.parse(localStorage.getItem(pendingKey)||'[]')){
   const r=recipes[id]
   if(!r||!Number.isInteger(id))continue
   if(difficulty(r)&&!Array.isArray(taps))continue
   found.add(r)
   if(taps)proof.set(r,taps)
  }
 }catch{}
}
let syncing=false,server=null
// Older versions saved the nine secrets on this device before profiles had recipe books.
function oldBook(){
 try{
  if(window.night?.demo||localStorage.getItem('lab-imported'))return
  secrets.forEach((r,i)=>{
   if(!difficulty(r)&&localStorage.getItem('lab-recipe-'+i)&&r[1].every(n=>n<12||found.has(secrets[n-12])))found.add(r)
  })
 }catch{}
}
function status(){
 const remaining=recipes.length-found.size
 const goal=remaining?'✦ +10 puncte la 15 rețete · '+remaining+(remaining===1?' rămasă':' rămase'):'✦ Cartea e completă!'
 $('bonus').textContent=server?.earned?'✦ Ai adus 10 puncte casei tale!':server?.team>=server?.cap?'Casa are deja 60 de puncte · '+(remaining?'Continuă colecția!':'Carte completă!'):!token?'Mod liber · fără puncte':server&&!server.playing?'Jocuri închise · mod liber':!remaining?'Se verifică bonusul…':goal
}
async function sync(){
 if(!token||syncing||night.player()!==token)return
 syncing=true
 $('retry').hidden=true
 try{
  function merge(v){
   if(!Array.isArray(v.found)||night.player()!==token)throw Error()
   server=v
   for(const i of v.found){registered.add(recipes[i]);found.add(recipes[i])}
   savePending()
  }
  if(!server?.playing||!server.found)merge(await night.ask('labState',{token}))
  if(server.playing){
   for(const r of found){
    if(registered.has(r))continue
    merge(await night.ask('labBrew',{token,ingredients:r[1],taps:proof.get(r)}))
    if(server.gain)window.hopEffect?.('relic')
   }
   if(!night.demo)try{localStorage.setItem('lab-imported','yes')}catch{}
  }
  status()
 }catch{
  $('bonus').textContent='Progres neconfirmat. Reîncearcă înainte să pleci.'
  $('retry').hidden=false
 }finally{
  syncing=false
  if(!$('pick').hidden)update()
  else counters()
  if($('pages').open)renderBook()
 }
}
$('retry').onclick=()=>{server=null;sync()}
window.addEventListener('hopnight',({detail})=>{
 if(!syncing&&server&&server.playing!==(detail.phase==='games')){server=null;sync()}
})
window.addEventListener('online',()=>{if(!$('retry').hidden)sync()})
restorePending()
oldBook()
const names=ids=>ids.map(i=>ingredients[i][0]).join(' · ')
// The original sprite set reserved files 12–15 for the laboratory props.
const basic=12,final=secrets.at(-1)
const unlocked=i=>i<basic||i>=20||found.has(secrets[i-basic])
const prize=recipe=>basic+secrets.indexOf(recipe)
const missing=recipe=>recipe[1].filter(i=>!unlocked(i))
const icon=i=>art(i<basic?i:i+4)
const art=i=>{const img=new Image();img.alt='';img.src='art/'+i+'.webp';return img}
let newIngredient=null
const section=i=>i>=basic&&i<20?'rare':'base'
function shelf(tab){
 for(const id of ['base','rare'])$(id).setAttribute('aria-pressed',String(tab===id))
 for(const [i,b] of [...$('ingredients').children].entries())b.hidden=section(i)!==tab
}
for(const id of ['base','rare'])$(id).onclick=()=>shelf(id)
function hint(recipe){
 const locked=missing(recipe)
 if(locked.length)return 'Mai întâi deblochează '+names(locked)+'.'
 const tabs=[...new Set(recipe[1].map(i=>({base:'De bază',rare:'Rare'})[section(i)]))]
 return recipe[2]+' ✦ '+tabs.join(' + ')
}
function track(recipe){
 $('clue').replaceChildren()
 $('clue').hidden=!recipe
 if(!recipe)return
 const title=document.createElement('strong'),dismiss=document.createElement('button')
 title.textContent=recipe[0]
 dismiss.textContent='×'
 dismiss.setAttribute('aria-label','Ascunde indiciul')
 dismiss.onclick=()=>track(null)
 $('clue').append(dismiss,title,hint(recipe))
}
const flask=$('pot').firstElementChild,paper=new Image()
const bottleSrc=r=>'art/flask-'+(r?recipes.indexOf(r):recipes.length)+'.webp'
paper.src='/assets/pergament.webp'
function renderBook(){
 $('list').replaceChildren()
 for(const recipe of recipes){
  if(recipe===secrets[0]||recipe===menu[0]){
   const h=document.createElement('h3')
   h.textContent=recipe===menu[0]?'Din meniul barului':'Rețetele secrete'
   $('list').append(h)
  }
  const [name,ids]=recipe,entry=document.createElement('article'),title=document.createElement('strong')
  title.textContent=(found.has(recipe)?'✦ ':'◇ ')+name
  const bottle=new Image()
  bottle.className=found.has(recipe)?'bottle':'bottle silhouette'
  bottle.alt=''
  bottle.loading='lazy'
  bottle.src=bottleSrc(recipe)
  entry.append(bottle,title)
  if(difficulty(recipe)){
   const heat=document.createElement('small')
   heat.className='heat'
   heat.textContent=difficulty(recipe)===3?'Maestru · 3 din 3':'Avansat · 2 din 3'
   entry.append(heat)
  }
  entry.append(found.has(recipe)?names(ids):hint(recipe))
  const badge=document.createElement('div')
  badge.className='prize'
  if(recipe[3]){
   const link=document.createElement('a')
   link.href='/meniu/'+recipe[3]+'/'
   link.textContent='Vezi băutura din meniu ↗'
   badge.append(link)
  }else if(recipe===final)badge.textContent='✦ Maestru al poțiunilor'
  else badge.append(icon(prize(recipe)),ingredients[prize(recipe)][0])
  entry.append(badge)
  if(!found.has(recipe)&&!missing(recipe).length&&!$('pick').hidden){
   const pin=document.createElement('button')
   pin.textContent='Păstrează indiciul'
   pin.onclick=()=>{track(recipe);shelf(section(ids.find(i=>!chosen.has(i))??ids[0]));$('pages').close()}
   entry.append(pin)
  }
  $('list').append(entry)
 }
}
$('book').onclick=()=>{
 renderBook()
 $('pages').showModal()
 $('pages').scrollTop=0
}
$('close').onclick=()=>$('pages').close()
function counters(){
 $('total').textContent=ingredients.slice(12,20).filter((_,n)=>unlocked(n+basic)).length+' / 8'
 $('count').textContent=found.size+' / '+recipes.length
 $('heading').textContent='Rețete · '+$('count').textContent
}
function update(){
 const ids=[...chosen]
 const hue=ids.reduce((v,i)=>v+ingredients[i][1],0)%360
 $('pot').style.setProperty('--liquid',ids.length?'hsl('+hue+',75%,47%)':'#397777')
 $('slots').replaceChildren()
 for(let n=0;n<3;n++){
  const slot=document.createElement('span')
  slot.append(n<ids.length?icon(ids[n]):'✧')
  $('slots').append(slot)
 }
 counters()
 $('msg').textContent=['Alege 3 ingrediente','Mai alege 2 ingrediente','Încă un ingredient','Cazanul e pregătit!'][ids.length]
 $('start').disabled=ids.length!==3
 for(const [i,b] of [...$('ingredients').children].entries()){
  b.classList.toggle('locked',!unlocked(i))
  if(!unlocked(i)){
   b.setAttribute('aria-label','Vezi cum deblochezi ingredientul '+ingredients[i][0])
   b.removeAttribute('aria-pressed')
   continue
  }
  b.removeAttribute('aria-label')
  b.disabled=ids.length===3&&!chosen.has(i)
  b.setAttribute('aria-pressed',String(chosen.has(i)))
 }
}
function fly(img){
 if(reduced||!img.animate)return
 const a=img.getBoundingClientRect(),b=$('brew').getBoundingClientRect()
 const x=b.x+b.width/2-a.x-a.width/2,y=b.y-a.y-a.height/2
 const copy=img.cloneNode()
 Object.assign(copy.style,{position:'fixed',left:a.x+'px',top:a.y+'px',width:a.width+'px',height:a.height+'px',objectFit:'contain',zIndex:10})
 document.body.append(copy)
 const flight=copy.animate([{transform:'none'},{transform:'translate('+x*.6+'px,'+(y-38)+'px) rotate(45deg)'},{transform:'translate('+x+'px,'+y+'px) scale(.1)'}],430)
 flight.onfinish=()=>{copy.remove();bounce()}
}
function bounce(){
 if(!reduced)$('pot').animate?.([{transform:'scale(1)'},{transform:'scale(1.09,.92)'},{transform:'scale(1)'}],280)
}
ingredients.forEach(([name],i)=>{
 const b=document.createElement('button'),img=icon(i)
 b.append(img,name)
 b.onclick=()=>{
  if(!unlocked(i)){
   track(secrets[i-basic])
   return
  }
  b.classList.remove('new')
  if(!chosen.delete(i)&&chosen.size<3){
   chosen.add(i);fly(img)
  }
  update()
 }
 $('ingredients').append(b)
})
const requested=menu.find(r=>r[3]===new URLSearchParams(location.search).get('reteta'))
shelf(requested?section(requested[1][0]):'base')
if(requested)track(requested)
let frame,round,hits,begin,center,radius,position,required,taps,recipe
function show(step){
 for(const id of ['pick','timing','result'])$(id).hidden=id!==step
}
function tick(t){
 const speed=required===3?900:required===2?1020:1200
 const phase=Math.max(0,t-begin)/((speed-round*90)*(reduced?1.6:1))
 position=100*Math.abs((phase%2)-1)
 if(reduced){
  const good=Math.abs(position-center)<=radius
  if(good!==$('meter').classList.contains('ready')){
   $('meter').classList.toggle('ready',good)
   $('signal').textContent=good?'✓ Acum!':'Așteaptă…'
  }
 }else $('needle').style.left=position+'%'
 frame=requestAnimationFrame(tick)
}
function next(){
 $('round').textContent='Fierberea '+(round+1)+' din 3'
 center=[45,68,31][round]
 radius=(required===3?[9,8,7]:required===2?[12,10,9]:[18,15,12])[round]
 $('zone').style.left=center-radius+'%'
 $('zone').style.width=radius*2+'%'
 $('target').textContent=required?'Reușite '+hits+' / '+required+' · '+(required===3?'Maestru':'Avansat'):'Reușite '+hits+' / 3 · Probă opțională'
 begin=performance.now()+240
 tick(begin)
}
function beginBrew(){
 if(chosen.size!==3)return
 cancelAnimationFrame(frame)
 recipe=recipes.find(([,ids])=>ids.every(i=>chosen.has(i)))
 required=difficulty(recipe)
 hits=round=0
 taps=[]
 if(reduced&&!required){finish(true);return}
 show('timing')
 $('msg').textContent='Controlează focul'
 $('timing').classList.remove('failed')
 $('meter').classList.toggle('static',reduced)
 $('instructions').textContent=reduced?'Apasă când apare „Acum!”.':'Apasă când acul ajunge în zona verde.'
 $('skip').textContent=required?'Schimbă ingredientele':'Încheie fără probă'
 $('hit').textContent='Prinde momentul'
 $('hit').focus({preventScroll:true})
 next()
 $('hit').scrollIntoView?.({block:'nearest'})
}
$('start').onclick=beginBrew
function hit(){
 if($('timing').hidden)return
 if($('timing').classList.contains('failed')){beginBrew();return}
 if(performance.now()<begin)return
 cancelAnimationFrame(frame)
 taps.push(position)
 const good=Math.abs(position-center)<=radius
 if(good)hits++
 bounce()
 $('msg').textContent=good?'Perfect!':'Ai ratat zona verde'
 round++
 if(hits+3-round<required){
  $('timing').classList.add('failed')
  $('msg').textContent='Poțiunea a eșuat!'
  $('round').textContent=hits+' din '+required+' reușite necesare'
  $('instructions').textContent='Am păstrat ingredientele. Mai încearcă o dată!'
  $('hit').textContent='Reîncearcă fierberea'
  return
 }
 if(round===3)finish(false)
 else next()
}
$('hit').onclick=hit
$('skip').onclick=()=>{
 if(!required){finish(true);return}
 cancelAnimationFrame(frame)
 show('pick');update()
}
function finish(skip){
 cancelAnimationFrame(frame)
 if(required&&(skip||hits<required))return
 const secret=recipe
 if(secret&&required)proof.set(secret,taps)
 const fresh=secret&&!found.has(secret)
 if(secret){found.add(secret);savePending();sync()}
 update()
 show('result')
 track(null)
 const reward=$('reward')
 reward.replaceChildren()
 newIngredient=fresh&&!secret[3]&&secret!==final?prize(secret):null
 reward.hidden=!fresh
 if(fresh){
  if(secret[3]){
   const drink=new Image()
   drink.src='/meniu/art/'+secret[3]+'.webp';drink.alt=''
   reward.append(drink,secret[0]+' · din meniul barului')
  }else if(secret===final)reward.textContent='✦ Maestru al poțiunilor · 9 / 9 secrete ✦'
  else {
   const i=newIngredient
   reward.append(icon(i),'Ai deblocat ingredientul „'+ingredients[i][0]+'”')
  }
 }
 $('again').textContent=newIngredient!==null?'Vezi ingredientele rare':'Prepară altă poțiune'
 flask.alt=secret?secret[0]:'Creație proprie'
 flask.src=bottleSrc(secret)
 $('brew').hidden=true
 $('msg').textContent=fresh?'Rețetă descoperită!':secret?secret[0]:'Creație proprie'
 $('grade').textContent=skip?'Poțiunea e gata!':['Fum de ucenic','Abur fermecat','Esență rară','Elixir perfect'][hits]+' · '+hits+'/3'
 $('formula').textContent=names([...chosen])
 $('title').value=secret?secret[0]:'Elixir de '+ingredients[[...chosen][0]][0].toLowerCase()
 bounce()
 render()
}
$('again').onclick=()=>{
 chosen.clear()
 shelf(newIngredient!==null?'rare':'base')
 for(const [i,b] of [...$('ingredients').children].entries())b.classList.toggle('new',i===newIngredient)
 show('pick');$('brew').hidden=false
 $('pot').firstElementChild.alt='Cazan'
 $('pot').firstElementChild.src='art/12.webp'
 update()
}
const canvas=document.createElement('canvas')
canvas.width=840;canvas.height=1050
function render(){
 const title=$('title').value.trim(),g=canvas.getContext('2d')
 $('save').hidden=!title||!flask.complete||!flask.naturalWidth
 if($('save').hidden)return
 g.clearRect(0,0,840,1050)
 if(paper.naturalWidth)g.drawImage(paper,0,0,840,1050)
 else {g.fillStyle='#ffe0ab';g.fillRect(0,0,840,1050)}
 g.strokeStyle='#7d4924';g.lineWidth=3;g.strokeRect(56,60,728,930);g.strokeRect(65,69,710,912)
 g.textAlign='center'
 function line(text,y,font,col='#48200d'){g.fillStyle=col;g.font=font;g.fillText(text,420,y,658)}
 line('H O P W A R T S   ✦   2 0 2 7',140,'bold 30px Georgia')
 line(title,258,'80px Caslon, Georgia','#752317')
 g.drawImage(flask,212,278,416,416)
 line($('grade').textContent,752,'42px Caslon, Georgia','#752317')
 line(names([...chosen]),822,'bold 38px Georgia')
 line(found.has(final)?'✦ Maestru al poțiunilor ✦':'Laboratorul de poțiuni',892,'48px Caslon, Georgia')
 line('Hops Gallery  ·  Galați',945,'italic 28px Georgia')
 $('save').href=canvas.toDataURL()
}
let redraw
$('title').oninput=()=>{
 if(!$('title').value.trim())$('save').hidden=true
 clearTimeout(redraw);redraw=setTimeout(render,250)
}
$('save').onclick=()=>{clearTimeout(redraw);render()}
for(const img of [paper,flask])img.onload=()=>{if(!$('result').hidden)render()}
update()
status()
sync()
})()
