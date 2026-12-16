const $=id=>document.getElementById(id),pad=$('pad'),ctx=pad.getContext('2d')
const H=['Gryffindraft','SlytherIPA','Ravenclager','Hufflepint']
const admin=sessionStorage.hostKey||'',token=admin?'':localStorage.playerKey||'',room=sessionStorage.quizRoom||''
let offset=0,data=null,rune=0,mode='practice',signature='',path=[],guide,ptr=null,particles=[],practicePoints=0,mark=0,waiting=false,fetching=false,lastRequest=0
const starfield=Array.from({length:105},()=>[Math.random()*100,Math.random()*100,Math.random()*.23+.04])
const now=()=>Date.now()+offset
async function ask(op,fields={}){
 const r=await fetch('https://hopwarts-quiz-2027.vladionutz.chatgpt.site/play',{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify({op,admin,room,token,...fields}),signal:AbortSignal.timeout(10000)})
 const v=await r.json()
 if(v.gate)throw Error('Intră din nou în quiz pentru acces la concurs.')
 if(v.error)throw Error(v.error)
 return v
}
const best=arr=>Math.max(0,...arr)
const tries=()=>data?.attempts?.[rune]||[]
const total=()=>Object.values(data?.attempts||{}).reduce((a,v)=>a+best(v),0)
const allowed=()=>mode==='practice'||(mode==='cast'&&!waiting&&tries().length<2&&best(tries())<30)
function announce(text){$('feedback').textContent=text}
function resetPad(i){
 rune=i;path=[];particles=[];ptr=null;mark=0;practicePoints=0
 guide=sampleTrace(runes[rune][1],250).line
 $('name').textContent=(i+1)+'/5 · '+runes[i][0]
 announce('Pornește de la punctul auriu')
}
function update(){
 const dt=data?.start?now()-data.start:null
 const live=dt!==null
 let next='practice',index=rune,remaining=0
 if(live){
  index=Math.max(0,Math.min(4,Math.floor(dt/13000)))
  if(dt<0){next='countdown';remaining=-dt}
  else if(dt>=65000)next='done'
  else if(dt%13000>=10000){next='pause';remaining=13000-dt%13000}
  else {next=data.house!=null?'cast':'watch';remaining=10000-dt%13000}
 }
 const sig=[live?data.round:'practice',next,index].join('/')
 if(signature!==sig){
  signature=sig;mode=next
  if(next!=='pause')resetPad(index)
  $('live').hidden=mode==='done';$('practice').hidden=live
  if(mode==='countdown')announce('Pregătește degetul…')
  if(mode==='pause')announce(admin?'Pauză':('Scor la această vrajă · '+best(tries())+' / 30'))
  if(mode==='watch')announce(admin?'Participanții desenează…':'Spectator · profil neînscris la start')
  if(mode==='cast')announce(allowed()?'Desenează acum!':'Încercări încheiate')
  if(live&&mode!=='done')$('mode').textContent=admin?'Organizator':H[data.house]||'Spectator'
  if(mode==='done'){$('mode').textContent='Proba s-a încheiat';$('results').hidden=false;$('results').textContent='Se calculează punctajul…';poll()}
 }
 $('clock').textContent=live?Math.ceil(remaining/1000)+' s':'∞'
 $('fill').style.width=(live?Math.min(100,remaining/(mode==='pause'?30:mode==='countdown'?80:100)):100)+'%'
 $('points').textContent=live?(data.house==null?'':total()+' / 150'):practicePoints+' / 30'
}
function renderPanel(v){
 $('private').hidden=admin||v.joined
 $('host').hidden=!admin
 if(!v.start)$('mode').textContent='Antrenament · fără puncte'+(v.joined?' · înscris':'')
 if(admin){
  $('registered').textContent=v.counts.reduce((x,y)=>x+y,0)+' profiluri înscrise · '+v.counts.map((n,i)=>H[i]+' '+n).join(' · ')
  $('go').hidden=!!v.start;$('reset').hidden=!v.start
 }
 update()
 if(v.bonus){
  $('results').hidden=false
  $('results').innerHTML='<h2>'+(mode==='done'?'Puncte pentru case':'Media curentă')+'</h2>'+(v.house!=null?'<div>Scorul tău · '+total()+' / 150</div>':'')+H.map((h,i)=>'<p>'+h+'<b>+'+v.bonus[i]+'</b></p>').join('')+(mode==='done'?'Punctele sunt incluse automat în Cupa Caselor.':'')
 }else if(mode!=='done')$('results').hidden=true
}
async function poll(){
 if(fetching||waiting||(!admin&&(!room||!token))||document.hidden)return
 fetching=true
 const t=Date.now(),request=++lastRequest
 try{
  const v=await ask('spellState')
  if(request!==lastRequest)return
  const rtt=Date.now()-t
  if(!data||v.round!==data.round||rtt<1200)offset=v.now-t-rtt/2
  data=v;$('msg').textContent='';renderPanel(v)
 }catch(e){$('msg').textContent=e.message}
 finally{fetching=false}
}
function spark(x,y,n){
 for(let i=0;i<n;i++)particles.push({x,y,vx:Math.random()-.5,vy:Math.random()-.6,life:1})
}
function dot([x,y],r,col){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=col;ctx.fill()}
function stroke(pts,color,width){
 ctx.beginPath();for(const [x,y] of pts)ctx.lineTo(x,y)
 ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()
}
function draw(t){
 requestAnimationFrame(draw)
 if(mode==='done'||!guide||document.hidden)return
 ctx.setTransform(8,0,0,8,0,0)
 ctx.fillStyle='#0c1022';ctx.fillRect(0,0,100,100)
 for(const [x,y,r] of starfield)dot([x,y],r,'#e7d6a5a8')
 ctx.strokeStyle='#ae915950';ctx.lineWidth=.25
 for(const radius of [45,47]){ctx.beginPath();ctx.arc(50,50,radius,0,Math.PI*2);ctx.stroke()}
 for(let i=0;i<48;i++){
  const a=i*Math.PI/24;dot([50+46*Math.cos(a),50+46*Math.sin(a)],i%6?.16:.52,'#d7a752')
 }
 ctx.lineJoin=ctx.lineCap='round'
 stroke(guide,'#3b4056',4.5);ctx.setLineDash([.2,2]);stroke(guide,'#f1dea8',.8);ctx.setLineDash([])
 ctx.shadowBlur=22;ctx.shadowColor='#ffbf47'
 dot(guide[0],2.35+.4*Math.sin(t/230),'#ffc04f');dot(guide[0],1,'#fffad3')
 if(ptr===null){
  const pos=Math.floor(t/12)%guide.length
  dot(guide[pos],1.3,'#fffde2')
  const [a,b]=guide[0],[u,v]=guide[8]
  const angle=Math.atan2(v-b,u-a)
  ctx.save();ctx.translate(a,b);ctx.rotate(angle)
  stroke([[4,-1.3],[6,0],[4,1.3]],'#ffda89',.8);ctx.restore()
 }
 if(path.length){
  ctx.shadowColor=mark===-1?'#ff5368':'#39e0ff'
  stroke(path,mark===-1?'#f5727e':'#8cffff',1.45)
  stroke(path,'#fffdeb',.44)
 }
 ctx.shadowBlur=0
 for(const p of particles){dot([p.x,p.y],p.life*.54,'#ffd576');p.x+=p.vx;p.y+=p.vy;p.life-=.033}
 particles=particles.filter(p=>p.life>0)
}
function point(e){
 const r=pad.getBoundingClientRect()
 return [(e.clientX-r.left)/r.width*100,(e.clientY-r.top)/r.height*100].map(z=>Math.max(0,Math.min(100,z)))
}
pad.onpointerdown=e=>{
 update()
 if(!allowed()||ptr!==null||!e.isPrimary)return
 const p=point(e)
 if(traceLength(p,guide[0])>13){announce('Începe la punctul auriu.');return}
 pad.setPointerCapture(e.pointerId);ptr=e.pointerId;path=[p];mark=0;announce('Urmărește traseul…')
}
pad.onpointermove=e=>{
 if(ptr!==e.pointerId)return
 const p=point(e)
 if(traceLength(path.at(-1),p)>.35){path.push(p);spark(...p,2)}
}
pad.onpointercancel=()=>{ptr=null;path=[]}
pad.onpointerup=async e=>{
 if(ptr!==e.pointerId)return
 ptr=null
 if(!allowed())return
 path.push(point(e))
 if(sampleTrace(path).total<8){path=[];announce('Trasează simbolul fără să ridici degetul.');return}
 const normalized=sampleTrace(path,128).line.map(p=>p.map(Math.round))
 const sig=signature,k=rune
 let pts=grade(k,normalized)
 if(mode==='cast'){
  if(now()>=data.start+k*13000+10000)return
  waiting=true;lastRequest++;announce('Se verifică…')
  try{
   const v=await ask('spellCast',{round:data.round,rune:k,path:normalized})
   pts=v.pts
   data.attempts[k]=[...(data.attempts[k]||[]),pts]
  }catch(err){announce(err.message);return}
  finally{waiting=false;poll()}
 }else practicePoints=pts
 if(sig!==signature)return
 const submitted=path
 setTimeout(()=>{if(path===submitted&&ptr===null&&allowed())path=[]},1200)
 mark=pts?1:-1
 if(pts){spark(...path.at(-1),50);navigator.vibrate?.(35)}
 announce((pts?'Vrajă reușită · '+pts+'/30':'Vraja s-a stins')+(mode==='cast'?(allowed()?' · Mai ai o încercare':' · Cel mai bun rezultat '+best(tries())):''))
}
$('prev').onclick=()=>resetPad((rune+4)%5)
$('next').onclick=()=>resetPad((rune+1)%5)
$('again').onclick=()=>resetPad(rune)
async function hostAction(op,label){
 if(!data||waiting||!confirm(label))return
 waiting=true;lastRequest++
 try{await ask(op,{rev:data.rev})}catch(e){alert(e.message)}
 finally{waiting=false;poll()}
}
$('go').onclick=()=>hostAction('spellStart','Pornești proba pentru toate profilurile înscrise în quiz? Start în 8 secunde.')
$('reset').onclick=()=>hostAction('spellReset','Ștergi rezultatele atelierului și bonusul din clasament? Celelalte probe rămân intacte.')
update();requestAnimationFrame(draw);setInterval(update,100);poll()
setInterval(()=>{poll()},2000)
document.addEventListener('visibilitychange',poll)
