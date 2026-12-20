const $=id=>document.getElementById(id),pad=$('pad'),ctx=pad.getContext('2d')
const admin=sessionStorage.hostKey||'',token=admin?'':night.player()||''
const ask=(op,fields={})=>night.ask(op,{admin,token,...fields})
const completed=new Set()
let rune=0,path=[],guide,ptr=null,particles=[],mark=0,waiting=false
const starfield=Array.from({length:105},()=>[Math.random()*100,Math.random()*100,Math.random()*.23+.04])
const still=window.matchMedia('(prefers-reduced-motion: reduce)').matches
let advanceTimer,interacted=false
const duel=typeof fight!=='undefined'
const gems=duel?[]:runes.map(()=>$('progress').appendChild(document.createElement('i')))
if(!duel)$('help').onclick=()=>{$('tips').showModal()}
function announce(text,hit=''){
 $('feedback').textContent=text
 $('feedback').dataset.hit=hit
}
function progress(){
 if(duel)return
 $('name').textContent=runes[rune][0]
 $('points').textContent=admin?'Exercițiu':'✦ '+completed.size+' / '+runes.length
 gems.forEach((gem,i)=>{
  gem.toggleAttribute('data-current',i===rune)
  gem.classList.toggle('learned',completed.has(i))
 })
}
function resetPad(i){
 if(waiting)return
 clearTimeout(advanceTimer)
 rune=i;path=[];particles=[];ptr=null;mark=0
 guide=sampleTrace(runes[rune][1],250).line
 progress()
 announce(completed.has(i)?'✓ Vrajă învățată':'Pornește de la punctul auriu')
}
async function load(){
 try{
  const v=await ask('spellState')
  for(const id of v.completed)completed.add(id)
  if(!interacted&&completed.has(rune))resetPad(Math.max(0,runes.findIndex((_,i)=>!completed.has(i))))
  else progress()
  $('msg').textContent=''
 }catch(e){$('msg').textContent=e.message}
}
function spark(x,y,n){
 if(still)return
 for(let i=0;i<n;i++)particles.push({x,y,vx:Math.random()-.5,vy:Math.random()-.6,life:1})
}
function dot([x,y],r,col){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=col;ctx.fill()}
function stroke(pts,color,width){
 ctx.beginPath();for(const [x,y] of pts)ctx.lineTo(x,y)
 ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()
}
const tau=2*Math.PI
let previousFrame=-100
function draw(t){
 requestAnimationFrame(draw)
 if(!guide||document.hidden||duel&&$('battle').hidden)return
 if(!path.length&&!particles.length&&t-previousFrame<32)return
 previousFrame=t
 ctx.setTransform(8,0,0,8,0,0)
 ctx.clearRect(0,0,100,100)
 if(still)t=0
 const win=mark===1
 const halo=ctx.createRadialGradient(50,50,0,50,50,50)
 halo.addColorStop(0,win?'#695333':'#263869')
 halo.addColorStop(.72,'#101932')
 halo.addColorStop(.91,win?'#a77b32':'#223663')
 halo.addColorStop(1,'#14214600')
 ctx.fillStyle=halo;ctx.fillRect(0,0,100,100)
 for(const [x,y,r] of starfield)dot([x,y],r,'#e7d6a5a8')
 ctx.strokeStyle=win?'#fff1a2':'#cfac68aa';ctx.lineWidth=.21
 for(const radius of [44.8,47]){ctx.beginPath();ctx.arc(50,50,radius,0,tau);ctx.stroke()}
 for(let i=0;i<72;i++){
  const a=i*tau/72,x=50+46*Math.cos(a),y=50+46*Math.sin(a)
  if(i%9)dot([x,y],i%3?.13:.31,'#ebc585')
  else{
   ctx.save();ctx.translate(x,y);ctx.rotate(a)
   ctx.fillStyle='#ffdc8c';ctx.beginPath()
   for(let j=0;j<8;j++){ctx.lineTo(j%2?.54:j%4?1.55:2.55,0);ctx.rotate(tau/8)}
   ctx.closePath();ctx.fill();ctx.restore()
  }
 }
 ctx.lineJoin=ctx.lineCap='round'
 stroke(guide,'#060c22',6.5);stroke(guide,'#384a78',5.5)
 stroke(guide,'#17294f',4.8)
 ctx.setLineDash([.12,2.1]);stroke(guide,'#badaff',.85);ctx.setLineDash([])
 ctx.shadowBlur=22;ctx.shadowColor='#ffbf47'
 if(!path.length){
  dot(guide[0],4.6+.7*Math.sin(t/230),'#ffc04f42')
  dot(guide[0],2.65,'#ffc04f');dot(guide[0],1.25,'#fffad3')
  const pos=Math.floor(t/12)%guide.length
  if(!still){
   stroke(guide.slice(Math.max(0,pos-20),pos+1),'#fff4bfaa',.85)
   dot(guide[pos],1.25,'#fffde2')
  }
  const [a,b]=guide[0],[u,v]=guide[8]
  ctx.save();ctx.translate(a,b);ctx.rotate(Math.atan2(v-b,u-a))
  stroke([[5,-1.3],[7,0],[5,1.3]],'#ffda89',.8);ctx.restore()
 }
 if(path.length){
  ctx.shadowColor=mark===-1?'#ff5368':win?'#ffc036':'#39e0ff'
  stroke(path,mark===-1?'#f5727e':win?'#ffda69':'#8cffff',2.45)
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
 if(duel&&!fight.canPlay())return
 if(waiting||ptr!==null||!e.isPrimary)return
 const p=point(e)
 if(traceLength(p,guide[0])>13){announce('Începe la punctul auriu.');return}
 interacted=true;clearTimeout(advanceTimer)
 pad.setPointerCapture(e.pointerId);ptr=e.pointerId;path=[p];mark=0;announce('Urmează lumina')
}
pad.onpointermove=e=>{
 if(ptr!==e.pointerId)return
 const p=point(e)
 if(traceLength(path.at(-1),p)>.35){path.push(p);spark(...p,2)}
}
pad.onpointercancel=e=>{if(e.pointerId===ptr)resetPad(rune)}
pad.onpointerup=async e=>{
 if(ptr!==e.pointerId)return
 ptr=null
 if(waiting)return
 path.push(point(e))
 if(sampleTrace(path).total<8){path=[];announce('Nu ridica degetul');return}
 const normalized=sampleTrace(path,128).line.map(p=>p.map(Math.round))
 if(duel){if(fight.canPlay())await fight.cast(normalized);return}
 const k=rune
 let success=grade(k,normalized)>0,points=0,capped=false
 if(success&&!admin&&!completed.has(k)){
  waiting=true;announce('Se verifică…')
  const buttons=document.querySelectorAll('#practice button')
  buttons.forEach(b=>b.disabled=true)
  try{
   const v=await ask('spellCast',{rune:k,path:normalized})
   success=v.success;points=v.points;capped=!!v.capped
   if(success)completed.add(k)
   $('msg').textContent=''
  }catch(err){path=[];announce(err.message);return}
  finally{waiting=false;buttons.forEach(b=>b.disabled=false)}
 }
 progress()
 mark=success?1:-1
 window.charm?.(success?'win':'fail')
 if(success)spark(...path.at(-1),55)
 if(!still)pad.animate?.(success?[
  {filter:'brightness(1)'},{filter:'brightness(1.48) drop-shadow(0 0 15px hsl('+((k*47+32)%360)+' 90% 65%))'},{filter:'brightness(1)'}
 ]:[{opacity:1},{opacity:.36},{opacity:1}],{duration:success?680:360})
 const finished=completed.size===runes.length
 announce(!success?'Mai încearcă!':points?(finished?'Toate vrăjile învățate! +1 ✦':'+1 punct pentru casă'):capped?'Vrajă reușită! Casa ta are deja maximum de 60 de puncte.':'Vrajă reușită!',success?'yes':'no')
 const submitted=path
 advanceTimer=setTimeout(()=>{
  if(path!==submitted||ptr!==null)return
  if(success&&completed.size<runes.length){
   let i=(k+1)%runes.length
   while(completed.has(i))i=(i+1)%runes.length
   resetPad(i)
  }else{path=[];mark=0}
 },success?1250:550)
}
function change(direction){
 interacted=true
 resetPad((rune+runes.length+direction)%runes.length)
}
if(duel){fight.init();requestAnimationFrame(draw)}else{
$('prev').onclick=()=>change(-1)
$('next').onclick=()=>change(1)
resetPad(0);requestAnimationFrame(draw);load()
document.addEventListener('visibilitychange',()=>{if(!document.hidden)load()})
}
