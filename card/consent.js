(()=>{
 const $=id=>document.getElementById(id)
 if(window.night?.demo)return
 const quiz=!!$('app'),version='hopwarts-group-2027-v1'
 const area=document.createElement('section')
 area.id='sharing'
 area.innerHTML=`
 <section id="invite" hidden>
 <button type="button" id="submitCard" aria-describedby="postInfo">Include-mă în postarea de grup</button>
 <p id="postInfo">Opțional. Hops Gallery va păstra și publica portretul cu numele tău pe rețelele sociale.</p>
 </section>
 <div role="status" id="sharingStatus"></div>`
 $('portrait').after(area)
 let sending=false,sent=false,revision=0
 const say=message=>$('sharingStatus').textContent=message
 async function request(op,fields){
  const form=new FormData()
  form.set('op',op)
  for(const [key,value] of Object.entries(fields))form.set(key,value)
  const response=await fetch('https://hopwarts-quiz-2027.vladionutz.chatgpt.site/cards',{method:'POST',body:form,signal:AbortSignal.timeout(45000)})
  if(!response.ok)throw Error('Eroare de trimitere')
  return response.json()
 }
 function sync(){
  if(!area.isConnected)return
  $('invite').hidden=!quiz||$('portrait').hidden||$('download').hidden
  $('submitCard').disabled=sending||sent||$('invite').hidden
  $('submitCard').hidden=$('postInfo').hidden=sent
 }
 window.resetCardConsent=()=>{revision++;sent=false;say('');sync()}
 new MutationObserver(sync).observe($('portrait'),{attributes:true,subtree:true,attributeFilter:['hidden']})
 $('submitCard').onclick=async()=>{
  if(sending||sent||$('invite').hidden||!quiz)return
  const current=revision
  const token=localStorage.playerKey
  if(!token){say('Intră din nou în quiz.');return}
  sending=true;sync();say('Se trimite cardul…')
  try{
   const blob=new Promise(resolve=>$('portrait').querySelector('canvas').toBlob(resolve,'image/png'))
   const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('withdraw:'+token))
   const receipt=Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('')
   const card=await blob
   if(!card)throw Error()
   const result=await request('send',{token,receipt,card,consent:version})
   if(!result.ok)throw Error()
   if(current===revision){sent=true;say('Card primit! Mulțumim.')}
  }catch{if(current===revision)say('Trimiterea nu a putut fi confirmată. Verifică internetul și încearcă din nou.')}
  finally{sending=false;sync()}
 }
 sync()
})()
