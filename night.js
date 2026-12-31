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
 const routes={4:'/',8:'/jocuri/gringotts/',9:'/jocuri/boggart/',12:'/jocuri/vraji/'}
 const phases={closed:'Porți închise',arrival:'Primirea invitaților',hat:'Ceremonia Pălăriei',games:'Competiția',pause:'Pauză',final:'Decernarea premiilor'}
 const url='https://hopwarts-api.vladionut192.workers.dev/play'
 async function ask(op,data={}){
  const res=await fetch(url,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify({op,demo,...(demo==='host'&&op==='cup'?{admin:sessionStorage.hostKey}:{}),...data}),signal:AbortSignal.timeout(10000)})
  const v=await res.json()
  if(v.error)throw Error(v.error)
  return v
 }
 // Banda de repetiție apare o singură dată, nu și în ferestrele încorporate.
 if(demo&&window.top===window.self)document.documentElement.classList.add('rehearsal')
 const available=(e,i)=>e.phase==='games'&&games.includes(i)&&(e.current!==4||i===4)&&!e.done.includes(i)&&(i!==4||e.current===4)
 function status(e,i){return e.done.includes(i)?'Finalizată':e.current===i?'În desfășurare':available(e,i)?'Joacă liber':e.phase==='final'?'Închisă':e.phase==='pause'?'Pauză':'Urmează'}
 const label=e=>games.includes(e.current)?names[e.current]:phases[e.phase]
 let event,delta=0,scene='',overlay
 function update(e,now,scores){
  if(!(e.midnight&&now<e.midnight+14000)&&e.current===4&&player()&&!sessionStorage.hostKey&&window.top===window.self&&!['/','/index.html'].includes(location.pathname)&&!location.pathname.startsWith('/quiz')&&!location.search.includes('tv')){
   let modal=document.getElementById('summon')
   if(!modal){
    modal=document.createElement('dialog');modal.id='summon'
    modal.style.cssText='max-width:min(90vw,460px);text-align:center;background:#142037;color:#fff2ce;border:2px solid #e3b970;padding:30px;border-radius:20px'
    const label=document.createElement('h2');label.textContent=e.tie?'Moarte subită':'Quizul Caselor'
    const link=document.createElement('a');link.href='/';link.textContent='Intră în Sala Mare →';link.style.cssText='display:block;background:#ffdc94;color:#301c0e;padding:15px;border-radius:10px;font:700 18px system-ui'
    modal.append(label,'Consiliul Caselor vă convoacă!',document.createElement('br'),document.createElement('br'),link)
    modal.oncancel=ev=>ev.preventDefault();document.body.append(modal);if(modal.showModal)modal.showModal();else{modal.open=true;modal.style.position='fixed';modal.style.zIndex='100000'}
   }
  }else document.getElementById('summon')?.remove()
  window.dispatchEvent(new CustomEvent('hopnight',{detail:{...e,scores,serverNow:now}}))
  event={...e,scores};delta=now-Date.now();show()
 }
 // The server provides the absolute target even before the last-minute game lock.
 const projection=location.pathname.startsWith('/tv/')
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 let clock,clockMode='',lastSecond,animation,expanded=false,preloaded=false
 function fireworks(canvas){
  const ctx=canvas.getContext('2d')
  if(!ctx)return
  const colors=['#ffd375','#fff4cf','#63e6cb','#ff856a','#83bfff']
  let sparks=[],next=0,last=0,burst=0
  function frame(now){
   animation=requestAnimationFrame(frame)
   if(now-last<30)return
   const dt=Math.min(.06,(now-last)/1000);last=now
   const w=canvas.clientWidth,h=canvas.clientHeight
   if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
   ctx.clearRect(0,0,w,h)
   ctx.globalCompositeOperation='lighter'
   if(now>=next){
    const x=(burst%2?.78:.22)*w+(Math.random()-.5)*w*.22,y=h*(.12+Math.random()*.55)
    for(let i=0;i<92;i++){
     const a=i*2.4,speed=(.06+Math.random()*.29)*Math.min(w,h)
     sparks.push({x,y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,life:1+Math.random()*.85,color:i%4?colors[burst%5]:colors[1]})
    }
    burst++;next=now+380+Math.random()*240
   }
   for(const p of sparks){
    ctx.globalAlpha=Math.min(1,p.life)*(.6+Math.random()*.4)
    ctx.strokeStyle=p.color;ctx.lineWidth=Math.max(1.35,h/510)
    ctx.beginPath();ctx.moveTo(p.x-p.vx*.085,p.y-p.vy*.085)
    p.x+=p.vx*dt;p.y+=p.vy*dt
    p.vx*=1-dt*1.35;p.vy+=dt*(h*.14-p.vy*1.35)
    ctx.lineTo(p.x,p.y);ctx.stroke();p.life-=dt
   }
   sparks=sparks.filter(p=>p.life>0)
  }
  animation=requestAnimationFrame(frame)
 }
 function countdown(e,t){
  const target=e.targetTime||e.midnight
  const left=target-t
  const active=target&&e.phase!=='final'&&left<=900000&&left>-(projection?60000:14000)
  if(!active){
   if(clock){clock.remove();clock=null;clockMode='';expanded=false;cancelAnimationFrame(animation)}
   return
  }
  if(!clock){
   clock=document.createElement('section');clock.id='newYear'
   document.body.append(clock)
  }
  const n=Math.ceil(left/1000)
  const compact=n>60&&(!projection||e.current===4)&&!expanded
  const mode=compact?'mini':n<=0?'greeting':n<=10?'last':'dial'
  if(mode!==clockMode){
   clockMode=mode;lastSecond=null;clock.className=mode
   cancelAnimationFrame(animation)
   if(!compact){
    document.getElementById('summon')?.remove()
    document.querySelectorAll('dialog[open]').forEach(d=>d.close?.())
   }
   if(compact){
    clock.innerHTML='<button type="button" aria-label="Deschide numărătoarea de Anul Nou">✦ 2027 · <time></time></button>'
    clock.firstChild.onclick=()=>{expanded=true;show()}
   }else if(mode==='greeting'){
    clock.innerHTML='<canvas aria-hidden="true"></canvas><div class="nyWish"><div>La mulți ani, Hopwarts!</div><strong>2027</strong></div>'
    if(!motion.matches)fireworks(clock.firstChild)
   }else{
    clock.innerHTML=`<div class="nyFace">
     <svg viewBox="0 0 400 400" aria-hidden="true">
      <circle cx="200" cy="200" r="189" stroke-width=".6"/>
      <circle cx="200" cy="200" r="181" stroke-width="8" pathLength="120" stroke-dasharray=".1 .9"/>
      <circle cx="200" cy="200" r="177" stroke-width="16" pathLength="12" stroke-dasharray=".026 .974"/>
      <circle cx="200" cy="200" r="162" stroke-width=".6"/>
      <circle class="nyArc" cx="200" cy="200" r="189" pathLength="900" transform="rotate(-90 200 200)"/>
     </svg>
     <div class="nyLabel">HOPWARTS</div><time role="timer"></time>
     <div class="nyYear">✦ 2027 ✦</div>
    </div><div class="nyToast"></div>`
    if(expanded&&n>60){
     const close=document.createElement('button');close.textContent='Minimizează'
     close.onclick=()=>{expanded=false;show()};clock.append(close)
    }
   }
  }
  if(lastSecond===n||n<=0)return
  lastSecond=n
  const digits=clock.querySelector('time')
  digits.textContent=mode==='last'?n:[Math.floor(n/60),n%60].map(x=>String(x).padStart(2,'0')).join(':')
  if(compact)return
  if(n<=60)clock.querySelector('button')?.remove()
  clock.querySelector('.nyArc').style.strokeDasharray=(n<=60?n*15:n)+' 900'
  clock.querySelector('.nyToast').textContent=n<=10?'Numărăm împreună!':n<=60?'Pregătiți paharele!':'Până la miezul nopții'
  if(mode==='last'&&!motion.matches)digits.animate?.([{transform:'scale(1.24)',opacity:.55},{transform:'scale(1)',opacity:1}],{duration:480,easing:'ease-out'})
 }
 function show(){
  if(!event)return
  const t=Date.now()+delta,e=event
  if(!preloaded&&(e.midnight||e.targetTime&&t>=e.targetTime-960000)){
   preloaded=true
   const bg=new Image();bg.src='/assets/new-year.webp'
  }
  countdown(e,t)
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
    const tint=['#b62036','#12845b','#295fb6','#c48b22']
    const seals=leaders.map(i=>'<img src="/palaria/crest/'+'GSRH'[i]+'.webp" alt="" style="--glow:'+tint[i]+'">').join('')
    const names=leaders.map(i=>'<span>'+houses[i]+'</span>').join(' ')
    content=step<0?'<h1>Decernarea premiilor</h1>':
     '<section class="prize" style="--light:'+(leaders.length===1?tint[leaders[0]]:'#ba8034')+'">'+
     '<small>✦ '+(rank===1?'Cupa Caselor':'Locul '+rank)+' ✦</small>'+
     (rank===1?'<img class="goldCup" src="/assets/trophy.svg" alt="">':'')+
     '<div class="winners">'+seals+'</div><h1>'+names+'</h1><p>'+points+(Math.abs(points)===1?' punct':' puncte')+'</p></section>'
   }
  }
  if(key===scene)return
  scene=key
  if(!overlay){overlay=document.createElement('section');overlay.id='celebrate';document.body.append(overlay)}
  overlay.style.zIndex='2147483647'
  overlay.style.pointerEvents=key?'auto':'none'
  overlay.hidden=!key
  overlay.innerHTML=content
  if(key&&!motion.matches){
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
 css.rel='stylesheet';css.href='/afterdark.css?v=3';document.head.append(css)
 const still=matchMedia('(prefers-reduced-motion: reduce)')
 let panel,active,skew=0,loop,previous
 const key='hop-party-'+(night.demo?'test':'live')
 window.charm=function(kind){
  if(document.hidden)return
  if(['win','fail','mail'].includes(kind))navigator.vibrate?.(kind==='fail'?[18,42,18]:28)
 }
 function sparks(){
  if(still.matches||document.hidden||!document.body)return
  const h=Number(document.body.dataset.house??sessionStorage.hopColor)
  const [glyph,color]=[['✦','#ff855b'],['∿','#76f6bf'],['❧','#8ccaff'],['✧','#ffe585']][h]||['✦','#ffe8ac']
  for(let i=0;i<10;i++){
   const dot=document.createElement('i');dot.className='nightSpark';dot.textContent=glyph
   dot.style.cssText='color:'+color+';left:'+(i%2?98:2)+'%;top:'+(48+Math.random()*48)+'%;animation-delay:'+i*12+'ms'
   document.body.append(dot);setTimeout(()=>dot.remove(),1100)
  }
 }
 document.addEventListener('DOMContentLoaded',()=>{
  const post=document.querySelector('#dock [data-page="post"]')
  if(post&&Number(sessionStorage.hopUnread)>0)post.dataset.unread=sessionStorage.hopUnread
  if(['/','/index.html'].includes(location.pathname)){
   const f=()=>{if(!document.hidden&&navigator.onLine)for(const src of ['/quiz/bar.svg?v=2','/quiz/taverna.webp','/gringotts/depths.webp','/assets/owl.webp','/clasament/medalioane.webp']){const img=new Image();img.fetchPriority='low';img.src=src}}
   if(!navigator.connection?.saveData)setTimeout(f,3000)
  }
  sparks()
 })
 document.addEventListener('click',ev=>{
  if(ev.target.closest('#dock a')){sparks()}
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
  document.body.append(box);box.showModal()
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
    coin.onclick=()=>{n++;coin.remove()}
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
