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
   if(!preview&&((!host&&!v.house)||(step&&!night.available(e,step))||(page==='capsula'&&!host&&(!e.midnight||v.now<e.midnight||night.demo)))){
    location.replace('/quiz/');return
   }
   document.documentElement.classList.remove('checking')
   if(!host&&step){
    let link=document.getElementById('quizNotice')
    if(!link&&e.current===4){
     link=document.createElement('a');link.id='quizNotice';link.href='/quiz/';link.className='entry'
     link.textContent='Quizul este activ · Intră acum →'
     document.querySelector('main').prepend(link)
    }
    if(link)link.hidden=e.current!==4
   }
   if(!host)night.update(e,v.now,v.scores)
  }catch{location.replace('/quiz/')}
  finally{checking=false}
 }
 guard()
 setInterval(()=>{if(!document.hidden)guard()},4000)
})()
