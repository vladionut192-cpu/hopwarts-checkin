(()=>{
 const $=id=>document.getElementById(id)
 const quiz=!!$('app'),version='hopwarts-group-2027-v1'
 const area=document.createElement('section')
 area.id='sharing'
 area.innerHTML=`
 <style>
 #sharing{max-width:510px;margin:12px auto;font:17px/1.35 Georgia,serif}
 #sharing [hidden]{display:none!important}
 #sharing label{display:flex;align-items:flex-start;text-align:left;gap:12px;padding:12px 0}
 #sharing input{display:block;width:23px;height:23px;flex-shrink:0;accent-color:#e4bb78;margin:2px}
 #sharing button{width:auto;margin:6px;padding:12px;font:600 16px Georgia,serif}
 #sharing button:disabled{opacity:.55}
 #sharing p{font-size:16px;margin:8px 0}
 #sharing section{border-top:1px solid #af8249;padding:14px 0}
 </style>
 <section id="invite" hidden>
 <small>Fotografia de grup · Opțional</small>
 <label><input type="checkbox" id="allow">Sunt de acord ca Hops Gallery să păstreze acest card cu fotografia și numele meu și să îl includă în postarea publică de grup de după Revelion, pe rețelele sociale.</label>
 <p>Trimitem doar cardul final. Poți participa și fără acord. Îl poți retrage aici, de pe acest dispozitiv, sau contactând Hops Gallery.</p>
 <button id="submitCard" disabled>Trimite cardul pentru postare</button>
 </section>
 <div role="status" id="sharingStatus"></div>
 <section id="savedCards" hidden></section>`
 $('portrait').after(area)
 const records=()=>JSON.parse(localStorage.hopCardReceipts||'{}')
 const save=(key,value)=>{
  const items=records()
  if(value)items[key]=value
  else delete items[key]
  localStorage.hopCardReceipts=JSON.stringify(items)
 }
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
 function refresh(){
  const target=$('savedCards')
  target.replaceChildren()
  target.hidden=true
  for(const [receipt,info] of Object.entries(records())){
   target.hidden=false
   const line=document.createElement('p'),btn=document.createElement('button')
   line.textContent='Card '+info.number+(info.pending?' · Trimitere neconfirmată':' · Acord activ pentru postarea de grup')
   btn.textContent='Retrage acordul și șterge copia'
   btn.disabled=sending
   btn.onclick=async()=>{
    if(sending||!confirm('Ștergi copia de pe server? Pentru copii deja descărcate sau publicate, contactează și Hops Gallery.'))return
    sending=true;sync();say('Se șterge…')
    try{
     await request('withdraw',{receipt})
     save(receipt,null)
     say('Copia de pe server a fost ștearsă. Dacă a fost deja descărcată sau publicată, anunță și Hops Gallery.')
    }catch{say('Ștergerea nu a fost confirmată. Reîncearcă.')}
    finally{sending=false;refresh();sync()}
   }
   target.append(line,btn)
  }
 }
 function sync(){
  if(!area.isConnected)return
  $('invite').hidden=!quiz||$('portrait').hidden||$('download').hidden
  $('submitCard').disabled=sending||!$('allow').checked
  $('allow').disabled=sending
 }
 $('allow').onchange=sync
 window.resetCardConsent=()=>{$('allow').checked=false;sync()}
 new MutationObserver(sync).observe($('portrait'),{attributes:true,subtree:true,attributeFilter:['hidden']})
 $('submitCard').onclick=async()=>{
  if(sending||!$('allow').checked||$('invite').hidden||!quiz)return
  const token=localStorage.playerKey,room=sessionStorage.quizRoom
  if(!token||!room){say('Intră din nou în quiz.');return}
  sending=true;sync();refresh();say('Se trimite cardul…')
  const number=localStorage.cardNumber||''
  try{
   const blob=new Promise(resolve=>$('portrait').querySelector('canvas').toBlob(resolve,'image/png'))
   const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('withdraw:'+token))
   const receipt=Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('')
   const card=await blob
   if(!card)throw Error()
   save(receipt,{number,pending:true})
   const result=await request('send',{token,room,receipt,card,consent:version})
   if(!result.ok)throw Error()
   save(receipt,{number})
   say('Card primit! Dacă îl modifici, trimite-l din nou pentru a înlocui copia.')
  }catch{say('Trimiterea nu a putut fi confirmată. Verifică internetul și încearcă din nou.')}
  finally{sending=false;$('allow').checked=false;refresh();sync()}
 }
 refresh();sync()
 for(const [receipt,item] of Object.entries(records())){
  request('status',{receipt}).then(v=>{
   if(sending||!records()[receipt])return
   if(v.saved)save(receipt,{number:item.number})
   else if(!item.pending)save(receipt,null)
   refresh()
  }).catch(()=>{})
 }
})()
