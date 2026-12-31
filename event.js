const $=id=>document.getElementById(id),H=['Gryffindraft','SlytherIPA','Ravenclager','Hufflepint']
const params=new URLSearchParams(location.hash.slice(1))
if(params.has('sala')||params.has('public'))sessionStorage.removeItem('hostKey')
if(params.has('gazda'))sessionStorage.hostKey=params.get('gazda')
if(location.hash)history.replaceState(null,'',location.pathname)
const admin=sessionStorage.hostKey||'',token=admin?'':night.player()||''
let busy=false,state,offset=0
async function api(op,data={}){
 const r=await fetch('https://hopwarts-api.vladionut192.workers.dev/play',{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify({op,admin,token,demo:night.demo,...data}),signal:AbortSignal.timeout(12000)})
 const v=await r.json()
 if(v.error)throw Error(v.error)
 return v
}
function connect(operation,render,options={}){
 let queued
 async function refresh(op,data){
  if(op&&busy){queued??=[op,data];return}
  if(busy)return
  busy=true
  try{
   const result=op?await api(op,data):null
   const t=Date.now(),v=await api(operation,options.fields)
   offset=v.now-(t+Date.now())/2
   $('live').hidden=false;$('msg').textContent=''
   state=v;render(v,result)
  }catch(e){$('msg').textContent=e.message;options.onError?.(e)}
  finally{busy=false;if(queued){const next=queued;queued=null;refresh(...next)}}
 }
 refresh()
 async function poll(){
  if(!document.hidden)await refresh()
  const q=state?.question
  const stop=q?.stage==='vote'?q.voteEnd:q?.stage==='wait'?q.start:q?.end
  // Cere casa exact când serverul o dezvăluie, nu la următoarea verificare.
  const reveal=state?.revealMs&&state.h==null?state.at+state.revealMs-Date.now()-offset+15:0
  setTimeout(poll,q&&q.stage!=='done'&&!document.hidden?Math.min(1200,Math.max(100,stop-Date.now()-offset+15)):reveal>0?Math.min(1400,Math.max(60,reveal)):1400)
 }
 setTimeout(poll,1400)
 return refresh
}
