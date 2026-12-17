(()=>{
 const $=id=>document.getElementById(id)
 if(window.night?.demo)return
 const quiz=!!$('app'),version='hopwarts-group-2027-v1'
 const area=document.createElement('section')
 area.id='sharing'
 area.innerHTML=`
 <section id="invite" hidden>
 <details id="groupChoice"><summary>Fotografia de grup · Opțional</summary>
 <label><input type="checkbox" id="allow">Sunt de acord ca Hops Gallery să păstreze acest card cu fotografia și numele meu și să îl includă în postarea publică de grup de după Revelion, pe rețelele sociale.</label>
 <p>Trimitem doar cardul final. Poți participa și fără acord. Dacă te răzgândești, spune-le organizatorilor să șteargă portretul sau contactează Hops Gallery.</p>
 <button id="submitCard" disabled>Trimite cardul pentru postare</button></details>
 </section>
 <div role="status" id="sharingStatus"></div>`
 $('portrait').after(area)
 let sending=false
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
  if($('invite').hidden)$('groupChoice').open=false
  $('submitCard').disabled=sending||!$('allow').checked||$('invite').hidden
  $('allow').disabled=sending
 }
 $('allow').onchange=sync
 window.resetCardConsent=()=>{$('allow').checked=false;sync()}
 new MutationObserver(sync).observe($('portrait'),{attributes:true,subtree:true,attributeFilter:['hidden']})
 $('submitCard').onclick=async()=>{
  if(sending||!$('allow').checked||$('invite').hidden||!quiz)return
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
   say('Card primit! Dacă îl modifici, trimite-l din nou pentru a înlocui copia.')
  }catch{say('Trimiterea nu a putut fi confirmată. Verifică internetul și încearcă din nou.')}
  finally{sending=false;$('allow').checked=false;sync()}
 }
 sync()
})()
