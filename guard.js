;(()=>{
 const page=location.pathname.split('/')[1]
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
   if(page==='duel'&&(host||e.phase!=='games')||page==='album'&&host){location.replace('/quiz/');return}
   if(!preview&&((!host&&!v.house)||(step&&!night.available(e,step))||(page==='capsula'&&!host&&(!e.midnight||v.now<e.midnight||night.demo)))){
    location.replace('/quiz/');return
   }
   document.documentElement.classList.remove('checking','retrying')
   if(!host)night.update(e,v.now,v.scores)
   }catch(err){
   if(err.name==='TimeoutError'||err.name==='AbortError'||err instanceof TypeError||!navigator.onLine||err instanceof SyntaxError){document.documentElement.classList.add('retrying');return}
   location.replace('/quiz/')}
  finally{checking=false}
 }
 window.addEventListener("online",guard)
 guard()
 setInterval(()=>{if(!document.hidden)guard()},4000)
})()
