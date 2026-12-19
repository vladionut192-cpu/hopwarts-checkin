window.night=(()=>{
 const params=new URLSearchParams(location.hash.slice(1))
 if(params.has('gazda')||params.has('sala'))sessionStorage.removeItem('testNight')
 if(params.has('repetitie')){
  sessionStorage.testNight=params.get('repetitie')
  sessionStorage.removeItem('hostKey')
  sessionStorage.removeItem('testPlayer')
 }
 const demo=sessionStorage.testNight||''
 const player=()=>demo?sessionStorage.testPlayer:localStorage.playerKey
 const names=['Porțile Hopwarts','Repartizarea pe case','Free Dobby','Pin the Nose','Quizul Caselor','Poțiunea Polisucc','Wingardium Leviosa','Rufe fermecate','Gringotts','Boggart','Miezul nopții','Capsula timpului','Atelierul de vrăji']
 const games=[2,3,4,5,6,12,7,8,9]
 const houses=['Gryffindraft','SlytherIPA','Ravenclager','Hufflepint']
 const routes={4:'/seara/',8:'/jocuri/gringotts/',9:'/jocuri/boggart/',12:'/jocuri/vraji/'}
 const phases={closed:'Porți închise',arrival:'Primirea invitaților',hat:'Ceremonia Pălăriei',games:'Competiția',pause:'Pauză',final:'Decernarea premiilor'}
 const url='https://hopwarts-api.vladionut192.workers.dev/play'
 async function ask(op,data={}){
  const res=await fetch(url,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify({op,demo,...data}),signal:AbortSignal.timeout(10000)})
  const v=await res.json()
  if(v.error)throw Error(v.error)
  return v
 }
 // Banda de repetiție apare o singură dată, nu și în ferestrele încorporate.
 if(demo&&window.top===window.self)document.documentElement.classList.add('rehearsal')
 const available=(e,i)=>e.phase==='games'&&games.includes(i)&&!e.done.includes(i)&&(i!==4||e.current===4)
 function status(e,i){return e.done.includes(i)?'Finalizată':e.current===i?'În desfășurare':available(e,i)?'Joacă liber':e.phase==='final'?'Închisă':e.phase==='pause'?'Pauză':'Urmează'}
 const label=e=>games.includes(e.current)?names[e.current]:phases[e.phase]
 let event,delta=0,scene='',overlay
 function update(e,now,scores){
  window.dispatchEvent(new CustomEvent('hopnight',{detail:{...e,scores,serverNow:now}}))
  event={...e,scores};delta=now-Date.now();show()
 }
 function show(){
  if(!event)return
  const t=Date.now()+delta,e=event
  let content='',key=''
  if(e.phase==='final'&&e.scores){
   const elapsed=t-e.finalAt
   const sorted=[0,1,2,3].sort((a,b)=>e.scores[a]-e.scores[b])
   const tiers=[...new Set(sorted.map(i=>e.scores[i]))]
   const step=Math.min(tiers.length-1,Math.floor(elapsed/3200))
   if(elapsed<26000){
    key='awards'+step
    const points=tiers[step],leaders=sorted.filter(i=>e.scores[i]===points)
    const rank=1+e.scores.filter(n=>n>points).length
    content=step<0?'<h1>Decernarea premiilor</h1>':'<small>'+(rank===1?'✦ Cupa Caselor ✦':'Locul '+rank)+'</small><div class="winners">'+leaders.map(i=>'<div class="flag" style="--pos:'+i*100/3+'%"></div>').join('')+'</div><h1>'+leaders.map(i=>houses[i]).join(' · ')+'</h1><p>'+points+' puncte</p>'
   }
  }else if(e.midnight&&t<e.midnight+14000){
   const n=Math.ceil((e.midnight-t)/1000)
   key='midnight'+Math.max(0,n)
   content=n>0?'<small>Revelion la Hopwarts</small><h1>'+n+'</h1>':'<h1>La mulți ani, Hopwarts!</h1><p>✦ 2027 ✦</p>'
  }
  if(key===scene)return
  scene=key
  if(!overlay){overlay=document.createElement('section');overlay.id='celebrate';document.body.append(overlay)}
  overlay.hidden=!key
  overlay.innerHTML=content
  if(key&&(!key.startsWith('midnight')||key==='midnight0')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   for(let j=0;j<68;j++){
    const dot=document.createElement('i'),a=j*2.4,r=12+Math.random()*54
    dot.style.cssText='--x:'+Math.cos(a)*r+'vmin;--y:'+Math.sin(a)*r+'vmin;animation-delay:'+Math.random()*1.7+'s;background:'+['#ffdb84','#a7dede','#ec7356'][j%3]
    overlay.append(dot)
   }
  }
 }
 setInterval(show,200)
 return {ask,update,phases,names,games,houses,routes,available,status,label,demo,player}
})()

// Effects share the existing clock and event feed. No additional polling.
;(()=>{
 if(sessionStorage.hostKey||window.self!==window.top||/tv|asteptare/.test(location.search))return
 const css=document.createElement('link')
 css.rel='stylesheet';css.href='/afterdark.css?v=1';document.head.append(css)
 const still=matchMedia('(prefers-reduced-motion: reduce)')
 let audio,enabled=localStorage.hopSound==='yes',panel,active,skew=0,loop,previous
 const key='hop-party-'+(night.demo?'test':'live')
 function unlock(){
  try{
   if(!enabled)return
   audio??=new AudioContext()
   if(audio.state==='suspended')audio.resume().catch(()=>{})
  }catch{}
 }
 document.addEventListener('pointerdown',unlock,{passive:true})
 window.charm=function(kind){
  if(document.hidden)return
  if(['win','fail','mail'].includes(kind))navigator.vibrate?.(kind==='fail'?[18,42,18]:28)
  if(!enabled||audio?.state!=='running')return
  if(kind==='page'){
   const buffer=audio.createBuffer(1,Math.floor(audio.sampleRate*.23),audio.sampleRate)
   const samples=buffer.getChannelData(0)
   let last=0
   for(let i=0;i<samples.length;i++){
    last=last*.77+(Math.random()-.5)*.032
    samples[i]=last*Math.sin(Math.PI*i/samples.length)
   }
   const paper=audio.createBufferSource();paper.buffer=buffer;paper.connect(audio.destination);paper.start()
  }
  const notes={mail:[620,470,620],win:[659,988,1318],fail:[170,122],coin:[1200,1680],page:[392,587]}
  for(const [k,hz] of (notes[kind]||notes.page).entries()){
   const t=audio.currentTime+k*.085,osc=audio.createOscillator(),gain=audio.createGain()
   osc.frequency.value=hz;osc.type='sine'
   if(kind==='mail')osc.frequency.exponentialRampToValueAtTime(hz*.63,t+.24)
   gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.055,t+.016);gain.gain.exponentialRampToValueAtTime(.0001,t+.4)
   osc.connect(gain).connect(audio.destination);osc.start(t);osc.stop(t+.42)
  }
 }
 function sparks(){
  if(still.matches||document.hidden||!document.body)return
  const h=Number(document.body.dataset.house??sessionStorage.hopColor)
  const [glyph,color]=[['✦','#ff855b'],['∿','#76f6bf'],['❧','#8ccaff'],['✧','#ffe585']][h]||['✦','#ffe8ac']
  for(let i=0;i<16;i++){
   const dot=document.createElement('i');dot.className='nightSpark';dot.textContent=glyph
   dot.style.cssText='color:'+color+';left:'+Math.random()*98+'%;top:'+(48+Math.random()*48)+'%;animation-delay:'+i*12+'ms'
   document.body.append(dot);setTimeout(()=>dot.remove(),1100)
  }
 }
 document.addEventListener('DOMContentLoaded',()=>{
  const post=document.querySelector('#dock [data-page="post"]')
  if(post&&Number(sessionStorage.hopUnread)>0)post.dataset.unread=sessionStorage.hopUnread
  const area=document.querySelector('#passPane')||(night.player()&&document.querySelector('.games'))
  if(area){
   const b=document.createElement('button');b.className='soundSwitch';b.type='button'
   function sync(){b.textContent=enabled?'♫ Sunet activ':'♫ Pornește sunetul';b.setAttribute('aria-pressed',String(enabled))}
   b.onclick=()=>{enabled=!enabled;localStorage.hopSound=enabled?'yes':'no';sync();unlock();window.charm('page')}
   sync();area.append(b)
  }
  if(location.pathname==='/seara/'){
   const f=()=>{if(!document.hidden&&navigator.onLine)for(const src of ['/quiz/bar.svg?v=2','/quiz/taverna.webp','/gringotts/depths.webp','/assets/owl.webp','/clasament/medalioane.webp']){const img=new Image();img.fetchPriority='low';img.src=src}}
   if(!navigator.connection?.saveData)setTimeout(f,3000)
  }
  sparks()
 })
 document.addEventListener('click',ev=>{
  if(ev.target.closest('#dock a')){window.charm('page');sparks()}
 })
 function close(remember){
  if(remember&&active)sessionStorage[key]=String(active.start)
  clearInterval(loop);panel?.remove();panel=null
 }
 function play(a){
  const box=panel=document.createElement('dialog')
  box.id='nightShow';box.className=a.kind
  box.innerHTML='<button class="dismiss" aria-label="Închide">×</button><section><h2></h2><p></p></section>'
  const title=box.querySelector('h2'),desc=box.querySelector('p'),section=box.querySelector('section')
  title.textContent={message:'Mesajul Directorului',rain:'Ploaia de aur',frost:'Înghețul umbrelor',eclipse:'Eclipsă'}[a.kind]
  box.querySelector('button').onclick=()=>close(true)
  box.oncancel=e=>{e.preventDefault();close(true)}
  document.body.append(box);box.showModal();window.charm('page')
  if(a.kind==='message'){desc.textContent=a.text;return}
  if(a.kind==='rain'){
   let n=0,last=0
   function step(){
    const t=Date.now()+skew
    if(t>=a.end){close(true);return}
    desc.textContent=Math.ceil((a.end-t)/1000)+' s · '+n+' monede'
    if(t-last<480)return
    last=t
    const coin=document.createElement('button');coin.className='goldDrop';coin.textContent='✦';coin.setAttribute('aria-label','Prinde moneda')
    coin.style.left=(5+Math.random()*75)+'%';coin.style.top=(still.matches?28+Math.random()*57:23)+'%'
    coin.onclick=()=>{n++;coin.remove();window.charm('coin')}
    box.append(coin);setTimeout(()=>coin.remove(),2400)
   }
   step();loop=setInterval(step,100);return
  }
  const frost=a.kind==='frost'
  desc.textContent=frost?'Unește stelele pentru a sparge gheața.':'Desenează Lumos ca să aprinzi lumina.'
  const points=frost?[[17,73],[38,27],[60,73],[82,27]]:[[28,18],[28,76],[74,76]]
  const field=document.createElement('div');field.className='traceField'
  section.append(field)
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg')
  svg.setAttribute('viewBox','0 0 100 100')
  const guide=document.createElementNS(ns,'polyline');guide.setAttribute('points',points.map(p=>p.join(',')).join(' '));svg.append(guide);field.append(svg)
  let k=0
  function hit(i){
   if(k!==i)return
   field.querySelectorAll('button')[k++].classList.add('lit')
   window.charm('coin')
   if(k===points.length){
    box.classList.add('cleared');desc.textContent=frost?'Gheața s-a spart!':'Lumos!'
    window.charm('win');setTimeout(()=>{if(panel===box)close(true)},1000)
   }
  }
  points.forEach(([x,y],i)=>{
   const b=document.createElement('button');b.style.left=x+'%';b.style.top=y+'%';b.textContent=i+1;b.onclick=()=>hit(i);field.append(b)
  })
  function trace(e){
   if(!points[k])return
   const r=field.getBoundingClientRect(),[x,y]=points[k]
   if(Math.hypot((e.clientX-r.left)/r.width*100-x,(e.clientY-r.top)/r.height*100-y)<12)hit(k)
  }
  field.onpointerdown=e=>{field.setPointerCapture(e.pointerId);trace(e)}
  field.onpointermove=e=>{if(field.hasPointerCapture(e.pointerId))trace(e)}
 }
 function check(){
  const t=Date.now()+skew
  if(!active||active.end<=t){close(false);active=null;return}
  if(panel||!document.body||document.hidden||active.start>t||sessionStorage[key]===String(active.start))return
  play(active)
 }
 window.addEventListener('hopnight',ev=>{
  const e=ev.detail
  if(!night.player()||sessionStorage.hostKey){close(false);active=null;return}
  if(active?.start!==e.surprise?.start)close(false)
  active=e.surprise;skew=(e.serverNow||Date.now())-Date.now()
  if(document.body?.dataset.house)sessionStorage.hopColor=document.body.dataset.house
  const h=Number(sessionStorage.hopColor)
  if(e.scores&&e.phase==='games'){
   if(previous&&e.scores[h]>previous[h]){window.charm('win');sparks()}
   previous=e.scores
  }
  check()
 })
 setInterval(()=>{if(active)check()},220)
})()
