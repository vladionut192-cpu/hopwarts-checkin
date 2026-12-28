;(()=>{
 const page=['/','/index.html'].includes(location.pathname)?'seara':(p=>p[0]==='jocuri'?p[1]:p[0])(location.pathname.split('/').filter(Boolean))
 if(!['seara','clasament','meniu','album'].includes(page)||sessionStorage.hostKey||window.self!==window.top||/tv|asteptare/.test(location.search))return
 let timer,ball,pending=false,allowed=false,player='',full=false
 const dueKey='hopwarts-flight-'+(night.demo?'test':'live')
 const schedule=delay=>{
  if(timer||full||pending||!allowed||document.hidden||ball)return
  const now=Date.now()
  if(delay==null){
   const due=Number(sessionStorage.getItem(dueKey))
   delay=due?Math.max(3000,due-now):35000+Math.random()*65000
  }
  sessionStorage.setItem(dueKey,String(now+delay))
  timer=setTimeout(()=>{timer=null;sessionStorage.removeItem(dueKey);fly()},delay)
 }
 function clear(){
  clearTimeout(timer);timer=null
  ball?.remove();ball=null
 }
 function available(){
  return allowed&&night.player()===player&&!document.hidden&&!document.querySelector('dialog[open],#unveil,#reader:not([hidden]),#offer:not([hidden]),#celebrate:not([hidden])')
 }
 async function fly(){
  if(!available()){schedule(12000);return}
  pending=true
  try{
   const t=Date.now(),v=await night.ask('ballOpen',{token:player})
   if(v.full){full=true;return}
   const left=v.left-(Date.now()-t)
   if(!v.key||left<800||!available())return
   const b=document.createElement('button')
   ball=b;b.className='wingedGold';b.setAttribute('aria-label','Prinde bila aurie pentru 5 puncte')
   b.innerHTML='<i></i><b>✦</b><i></i>'
   document.body.append(b)
   const points=[.1,.68,.32,.88,.12].map(x=>({left:x*(innerWidth-94)+'px',top:(.17+Math.random()*.48)*innerHeight+'px'}))
   if(matchMedia('(prefers-reduced-motion: reduce)').matches)Object.assign(b.style,points[1])
   else b.animate?.(points,{duration:left,fill:'forwards'})
   const end=setTimeout(()=>{if(ball===b){clear();schedule(90000+Math.random()*120000)}},left)
   b.onclick=async()=>{
    b.disabled=true;clearTimeout(end)
    try{
     const r=await night.ask('ballCatch',{key:v.key,token:player})
     full=r.count>=3;b.textContent=r.capped?'Prinsă! ✦':'+5 ✦';navigator.vibrate?.(25)
    }catch{b.textContent='A zburat!'}
    setTimeout(()=>{if(ball===b){clear();schedule(90000+Math.random()*120000)}},1400)
   }
  }catch{}finally{pending=false;schedule(94000)}
 }
 window.addEventListener('hopnight',ev=>{
  const e=ev.detail
  if(player!==night.player()){clear();player=night.player();full=false}
  allowed=!!player&&e.phase==='games'&&e.current!==4&&!document.fullscreenElement
  if(!allowed)clear();else schedule()
 })
 document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();else schedule()})
})()
