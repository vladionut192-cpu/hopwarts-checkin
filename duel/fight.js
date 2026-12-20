const fight=(()=>{
 let match,offset=0,polling=false,pending=false,closed='',serial=0,display=''
 const now=()=>Date.now()+offset
 function tick(){
  if(!match||match.result)return
  const remain=Math.ceil((match.end-now())/1000)
  if(!match.start){$('info').textContent='Invitația expiră în '+Math.max(0,remain)+' s';return}
  const before=Math.ceil((match.start-now())/1000)
  $('clock').textContent=before>0?'Start în '+before:remain>0?remain+' s':'Timp!'
  pad.style.visibility=before>0?'hidden':'visible'
  if(before<=0&&display!==match.id){
   display=match.id;resetPad(match.rune)
  }
 }
 function render(v){
  match=v.match
  if(match?.id===closed)match=null
  window.hopDuel?.(v,match)
  $('lobby').hidden=!!match
  $('challenge').hidden=!match||!!match.start||!!match.result
  $('battle').hidden=!match?.start||!!match.result
  $('outcome').hidden=!match?.result
  if(!match){
   const select=$('opponent'),old=select.value
   if(select.dataset.items!==JSON.stringify(v.people)){
    select.dataset.items=JSON.stringify(v.people)
    select.replaceChildren(new Option(v.people.length?'Alege un invitat':'Așteptăm adversari…',''))
    for(const [id,n,h] of v.people)select.add(new Option(n+' · '+h,id))
    select.value=old
    if(select.selectedIndex<0)select.selectedIndex=0
   }
   $('invite').disabled=!select.value
   return
  }
  if(match.result){
   ptr=null
   $('verdict').textContent=match.result==='cancel'?'Invitație anulată':match.result==='time'?'Timp expirat':match.winner===v.me?(match.capped?'Victorie! Casa ta are deja maximum de 50 de puncte.':'Victorie! +5 puncte pentru casă'):match.opponent+' a câștigat duelul.'
   return
  }
  const receive=match.b===v.me
  $('who').textContent=receive?match.opponent+' te provoacă!':'Aștepți răspunsul de la '+match.opponent
  $('accept').hidden=!receive
  $('cancel').textContent=receive?'Refuză':'Anulează'
  tick()
  if(v.missed)announce('Mai încearcă!')
 }
 async function run(op='duelState',data={}){
  if(pending||op==='duelState'&&(polling||document.hidden))return
  const action=op!=='duelState',id=++serial
  if(action)pending=true
  else polling=true
  try{
   const t=Date.now(),v=await ask(op,{match:match?.id,...data})
   if(id!==serial)return
   offset=v.now-(t+Date.now())/2
   $('msg').textContent='';render(v)
  }catch(e){if(id===serial)$('msg').textContent=e.message}
  finally{if(action)pending=false;else polling=false}
 }
 function init(){
  $('opponent').onchange=()=>$('invite').disabled=!$('opponent').value
  $('invite').onclick=()=>run('duelInvite',{to:Number($('opponent').value)})
  $('accept').onclick=()=>run('duelAccept')
  $('cancel').onclick=()=>run('duelCancel')
  $('back').onclick=()=>{closed=match.id;run()}
  setInterval(tick,100)
  async function poll(){await run();setTimeout(poll,match&&!match.result?800:2300)}
  poll()
 }
 return {init,canPlay:()=>!pending&&match?.start&&!match.result&&now()>=match.start&&now()<match.end,
  cast:async trace=>{announce('Se verifică…');await run('duelCast',{path:trace});path=[]}}
})()
