;(()=>{
 const script=document.currentScript
 const route=script.dataset.room
 const query=new URLSearchParams(location.search)
 if(window.top!==window||sessionStorage.hostKey||query.has('tv')||query.has('asteptare'))return
 const body=document.body,by=id=>document.getElementById(id)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const save=navigator.connection?.saveData
 const motion=()=>!reduced.matches&&!save&&!document.hidden
 const backdrop=document.createElement('div')
 backdrop.id='scenery';backdrop.setAttribute('aria-hidden','true')
 body.append(backdrop)
 const homes=['lion','serpent','eagle','badger']
 const inHouse=()=>homes[body.dataset.house]
 const palette=['#ff7154','#46e29a','#6ab9ff','#ffc640']
 function enter(room){
  if(room===body.dataset.room)return
  body.dataset.room=room
  body.classList.toggle('commonRoom',homes.includes(room))
  backdrop.style.backgroundImage='url("/rooms/'+room+'.webp")'
  backdrop.replaceChildren()
  if(!motion())return
  const embers=homes.includes(room)||room==='lab'
  const type=room==='post'?'snow':room==='menu'||room==='lab'?'bubble':embers?'ember':room==='map'?'':room==='cup'?'taper':'dust'
  if(type)for(let i=0;i<(type==='snow'?15:9);i++){
   const fleck=document.createElement('i')
   fleck.className=type
   fleck.style.cssText='left:'+Math.random()*98+'%;top:'+(embers?45+Math.random()*35:Math.random()*80)+'%;--lag:-'+Math.random()*7+'s;--pace:'+(4+Math.random()*5)+'s'
   backdrop.append(fleck)
  }
  if(backdrop.animate)backdrop.animate([{opacity:.32},{opacity:1}],{duration:480})
 }
 function choose(){
  const evening=by('evening')
  if(evening&&!evening.hidden){
   for(const tab of ['map','post'])if(by(tab+'Pane')&&!by(tab+'Pane').hidden)return enter(tab)
  }
  const app=by('app')
  if(app&&!app.hidden&&app.querySelector('#clock,.ans'))return enter('quiz')
  if(inHouse()||app?.querySelector('#filter,.eventLogo')||!by('waiting')?.hidden)enter(inHouse()||'cup')
 }
 if(route==='seara'){
  const changes=new MutationObserver(choose)
  for(const id of ['evening','app','mapPane','postPane'])if(by(id))changes.observe(by(id),{attributes:true,attributeFilter:['hidden','data-stage'],childList:true})
  changes.observe(body,{attributes:true,attributeFilter:['data-house']})
  choose()
 }else enter(route)
 if(save)body.classList.add('stillRoom')
 document.addEventListener('visibilitychange',()=>body.classList.toggle('roomPaused',document.hidden))
 // Keep the decorative layer separate from all touch targets and the fixed dock.
 let frame=0
 function depth(x,y){
  if(frame||!motion())return
  frame=requestAnimationFrame(()=>{
   frame=0
   backdrop.style.transform='translate3d('+Math.max(-6,Math.min(x,6))+'px,'+Math.max(-6,Math.min(y,6))+'px,0)'
  })
 }
 if(motion()&&matchMedia('(pointer:coarse)').matches){
  if(window.DeviceOrientationEvent&&!DeviceOrientationEvent.requestPermission){
   let baseline
   addEventListener('deviceorientation',e=>{
    if(e.gamma==null||e.beta==null)return
    baseline??=e.beta
    depth(e.gamma*.25,(e.beta-baseline)*.25)
   },{passive:true})
  }
  addEventListener('scroll',()=>depth(0,5*Math.sin(scrollY/200)),{passive:true})
 }
 function effect(kind){
  if(!motion())return
  const layer=document.createElement('div')
  layer.className='roomMagic '+kind
  layer.setAttribute('aria-hidden','true')
  if(kind==='flight')layer.innerHTML='<img src="/assets/owl.webp" alt="">'
  if(kind==='seal')layer.innerHTML='<i><img src="/assets/sigiliu.webp" alt=""></i>'
  if(kind==='relic')for(let i=0;i<18;i++){
   const p=document.createElement('i')
   p.style.cssText='--angle:'+i*20+'deg;--reach:'+(20+Math.random()*25)+'vmin'
   layer.append(p)
  }
  ;(kind==='relic'&&by('cardView')?.open?by('cardView'):body).append(layer)
  setTimeout(()=>layer.remove(),2050)
 }
 window.hopEffect=effect
 if(route==='album'){
  const seals=document.createElement('div')
  seals.id='stamps'
  by('collection').before(seals)
  const count=by('count')
  function refresh(){
   const n=Math.max(0,parseInt(count.textContent,10)-1)
   seals.replaceChildren()
   for(const goal of [5,10,20,30]){
    const b=document.createElement('span')
    b.classList.toggle('earned',n>=goal);b.textContent=goal
    b.setAttribute('aria-label',goal+' invitați · '+(n>=goal?'sigiliu obținut':'sigiliu blocat'))
    seals.append(b)
   }
  }
  seals.setAttribute('aria-label','Sigilii pentru invitații descoperiți')
  new MutationObserver(refresh).observe(count,{childList:true})
  refresh()
 }
 if(route==='duel'){
  const arena=document.createElement('div')
  arena.id='rivals'
  arena.innerHTML='<figure><img alt=""><figcaption>Tu</figcaption></figure><div><i></i><i></i></div><figure><img alt=""><figcaption></figcaption></figure>'
  arena.hidden=true;by('challenge').before(arena)
  const [self,them]=arena.querySelectorAll('img')
  const known=new Map()
  let last,url
  function avatar(img,h){
   img.src=h>=0&&h<4?'/palaria/crest/'+'GSRH'[h]+'.webp':'/assets/icon-512.png'
   arena.style.setProperty(img===self?'--left':'--right',palette[h]||'#e4b987')
  }
  async function portraits(id,other){
   const token=night.player()
   const v=await night.ask('albumState',{token})
   if(id!==last)return
   const me=v.cards.find(c=>c.k===v.me),guest=v.cards.find(c=>c.k===other)
   if(me){
    avatar(self,me.house)
    try{
     const mine=JSON.parse((night.demo?sessionStorage:localStorage).hopCardMini||'null')
     if(mine?.label===me.name&&mine.src)self.src=mine.src
    }catch{}
   }
   if(!guest)return
   avatar(them,guest.house)
   if(!guest.photo||save)return
   const data=new FormData()
   for(const [key,val] of Object.entries({op:'albumPhoto',k:other,token}))data.set(key,val)
   const r=await fetch('https://hopwarts-api.vladionut192.workers.dev/cards',{method:'POST',body:data})
   if(!r.ok)return
   const blob=await r.blob()
   if(id===last)them.src=url=URL.createObjectURL(blob)
  }
  window.hopDuel=(v,m)=>{
   for(const [k,,house] of v.people||[])known.set(k,night.houses.indexOf(house))
   arena.hidden=!m
   if(m?.id!==last){
    last=m?.id
    if(url){URL.revokeObjectURL(url);url=null}
    if(!m)return
    const other=m.a===v.me?m.b:m.a
    avatar(self,Number(sessionStorage.hopColor));avatar(them,known.get(other))
    arena.querySelector('figure:last-child figcaption').textContent=m.opponent
    portraits(last,other).catch(()=>{})
   }
   arena.dataset.win=m?.winner==null?'':m.winner===v.me?'left':'right'
  }
 }
})()
