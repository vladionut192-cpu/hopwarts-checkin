(()=>{
 const $=id=>document.getElementById(id)
 if(window.night?.demo)return
 if(!$('app'))return
 const version='hopwarts-group-2027-v1'
 const finish=$('finish')
 finish.lastChild.textContent='Confirmă și trimite portretul'
 finish.setAttribute('aria-describedby','postInfo')
 const info=document.createElement('p')
 info.id='postInfo'
 info.textContent='Prin confirmare, accepți ca Hops Gallery să păstreze portretul cu numele tău și să îl publice în postarea de grup pe rețelele sociale. Dacă te răzgândești, spune-ne.'
 finish.before(info)
 const area=document.createElement('section')
 area.id='sharing'
 area.innerHTML='<div role="status" id="sharingStatus"></div>'
 $('portrait').after(area)
 let sending=false,revision=0
 const say=message=>$('sharingStatus').textContent=message
 async function request(op,fields){
  const form=new FormData()
  form.set('op',op)
  for(const [key,value] of Object.entries(fields))form.set(key,value)
  const response=await fetch('https://hopwarts-quiz-2027.vladionutz.chatgpt.site/cards',{method:'POST',body:form,signal:AbortSignal.timeout(45000)})
  if(!response.ok)throw Error('Eroare de trimitere')
  return response.json()
 }
 window.resetCardConsent=()=>{revision++;say('')}
 window.sendConfirmedPortrait=async()=>{
  if(sending||$('portrait').hidden||$('result').hidden||$('download').hidden)return
  const current=revision
  const token=localStorage.playerKey
  if(!token){say('Intră din nou în quiz.');return}
  sending=true;$('edit').disabled=true;say('Se trimite cardul…')
  try{
   const blob=new Promise(resolve=>$('portrait').querySelector('canvas').toBlob(resolve,'image/png'))
   const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('withdraw:'+token))
   const receipt=Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('')
   const card=await blob
   if(!card)throw Error()
   const result=await request('send',{token,receipt,card,consent:version})
   if(!result.ok)throw Error()
   if(current===revision)say('Portret trimis la Hops Gallery.')
  }catch{if(current===revision)say('Trimitere neconfirmată. Apasă „Editează portretul” și confirmă din nou.')}
  finally{sending=false;$('edit').disabled=false}
 }
})()
