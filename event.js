const $=id=>document.getElementById(id),H=['Gryffindraft','SlytherIPA','Ravenclager','Hufflepint']
const params=new URLSearchParams(location.hash.slice(1))
if(params.has('sala')){sessionStorage.removeItem('hostKey');sessionStorage.quizRoom=params.get('sala')}
if(params.has('gazda'))sessionStorage.hostKey=params.get('gazda')
if(location.hash)history.replaceState(null,'',location.pathname)
const admin=sessionStorage.hostKey||'',token=admin?'':localStorage.playerKey||''
let room=sessionStorage.quizRoom||'',busy=false,state,offset=0
async function api(op,data={}){
 const r=await fetch('https://hopwarts-quiz-2027.vladionutz.chatgpt.site/play',{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify({op,admin,room,token,...data}),signal:AbortSignal.timeout(12000)})
 const v=await r.json()
 if(v.gate){$('gate').hidden=false;$('live').hidden=true;throw Error('Introdu codul sălii din quiz.')}
 if(v.error)throw Error(v.error)
 return v
}
function connect(operation,render){
 $('gate').onsubmit=e=>{e.preventDefault();room=sessionStorage.quizRoom=$('room').value.trim().toUpperCase();refresh()}
 let queued
 async function refresh(op,data){
  if(op&&busy){queued??=[op,data];return}
  if(busy||(!op&&!$('gate').hidden&&!room&&!admin))return
  busy=true
  try{
   const result=op?await api(op,data):null
   const t=Date.now(),v=await api(operation)
   offset=v.now-(t+Date.now())/2
   $('gate').hidden=true;$('live').hidden=false;$('msg').textContent=''
   state=v;render(v,result)
  }catch(e){$('msg').textContent=e.message}
  finally{busy=false;if(queued){const next=queued;queued=null;refresh(...next)}}
 }
 if(!room&&!admin)$('gate').hidden=false
 else refresh()
 setInterval(()=>{if($('gate').hidden&&!document.hidden)refresh()},1400)
 return refresh
}
