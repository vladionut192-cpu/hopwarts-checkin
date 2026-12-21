;(()=>{
 const page=(p=>p[0]==='jocuri'?p[1]:p[0])(location.pathname.split('/').filter(Boolean))
 const step={gringotts:8,vraji:12,boggart:9}[page]
 document.documentElement.classList.add('checking')
 let checking=false
 async function guard(){
  if(checking)return
  checking=true
  try{
   const v=await night.ask('state',{admin:sessionStorage.hostKey||'',token:night.player()})
   const e=v.event
   const host=!!v.codes
   const preview=host&&page==='gringotts'&&new URLSearchParams(location.search).has('preview')
   if(!host&&v.house&&e.current===4){
    document.documentElement.classList.remove('checking','retrying')
    night.update(e,v.now,v.scores);return
   }
   if(page==='duel'&&(host||e.phase!=='games')||page==='album'&&host){location.replace('/seara/');return}
   if(!preview&&((!host&&!v.house)||(step&&!night.available(e,step))||(page==='capsula'&&!host&&(!e.midnight||v.now<e.midnight||night.demo)))){
    location.replace('/seara/');return
   }
   const welcome=document.getElementById('menuWelcome')
   if(welcome){
    welcome.hidden=host||!night.houses.includes(v.house)||!v.label
    if(!welcome.hidden){
     const house=welcome.querySelector('small')
     if(house.textContent!==v.house){
      house.textContent=v.house
      welcome.querySelector('img').src='/quiz/banners/'+encodeURIComponent(v.house)+'.webp'
     }
     welcome.querySelector('.greeting').textContent='Salut, '+v.label+'!'
    }
   }
   document.documentElement.classList.remove('checking','retrying')
   if(!host)night.update(e,v.now,v.scores)
   }catch(err){
   if(err.name==='TimeoutError'||err.name==='AbortError'||err instanceof TypeError||!navigator.onLine||err instanceof SyntaxError){document.documentElement.classList.add('retrying');return}
   location.replace('/seara/')}
  finally{checking=false}
 }
 window.addEventListener("online",guard)
 guard()
 setInterval(()=>{if(!document.hidden)guard()},4000)
})()
