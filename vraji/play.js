const $=id=>document.getElementById(id),pad=$('pad'),ctx=pad.getContext('2d')
const admin=sessionStorage.hostKey||'',token=admin?'':night.player()||''
const ask=(op,fields={})=>night.ask(op,{admin,token,...fields})
const completed=new Set()
let rune=0,path=[],guide,ptr=null,particles=[],mark=0,waiting=false
const starfield=Array.from({length:105},()=>[Math.random()*100,Math.random()*100,Math.random()*.23+.04])
function announce(text){$('feedback').textContent=text}
function progress(){
 $('name').textContent=(rune+1)+'/'+runes.length+' · '+runes[rune][0]+(completed.has(rune)?' ✓':'')
 $('points').textContent=admin?'Exercițiu':completed.size+' / '+runes.length+' ✦'
 $('fill').style.width=100*completed.size/runes.length+'%'
}
function resetPad(i){
 if(waiting)return
 rune=i;path=[];particles=[];ptr=null;mark=0
 guide=sampleTrace(runes[rune][1],250).line
 progress()
 announce(completed.has(i)?'Vrajă învățată · Repetă pentru distracție':'Pornește de la punctul auriu')
}
async function load(){
 try{
  const v=await ask('spellState')
  for(const id of v.completed)completed.add(id)
  progress()
  $('msg').textContent=''
 }catch(e){$('msg').textContent=e.message}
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
 if(!guide||document.hidden)return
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
 if(waiting||ptr!==null||!e.isPrimary)return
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
 if(waiting)return
 path.push(point(e))
 if(sampleTrace(path).total<8){path=[];announce('Trasează simbolul fără să ridici degetul.');return}
 const normalized=sampleTrace(path,128).line.map(p=>p.map(Math.round))
 const k=rune
 let success=grade(k,normalized)>0,points=0
 if(success&&!admin&&!completed.has(k)){
  waiting=true;announce('Se verifică…')
  const buttons=document.querySelectorAll('#practice button')
  buttons.forEach(b=>b.disabled=true)
  try{
   const v=await ask('spellCast',{rune:k,path:normalized})
   success=v.success;points=v.points
   if(success)completed.add(k)
   $('msg').textContent=''
  }catch(err){announce(err.message);return}
  finally{waiting=false;buttons.forEach(b=>b.disabled=false)}
 }
 progress()
 mark=success?1:-1
 if(success){spark(...path.at(-1),55);navigator.vibrate?.(35)}
 announce(!success?'Mai încearcă! Urmărește lumina.':points?(completed.size===runes.length?'Ai învățat toate vrăjile! +1 punct':'Vrajă învățată! +1 punct pentru casă'):'Bravo! Vrajă reușită ✦')
 const submitted=path
 setTimeout(()=>{if(path===submitted&&ptr===null)path=[]},1200)
}
$('prev').onclick=()=>resetPad((rune+runes.length-1)%runes.length)
$('next').onclick=()=>resetPad((rune+1)%runes.length)
$('again').onclick=()=>resetPad(rune)
resetPad(0);requestAnimationFrame(draw);load()
document.addEventListener('visibilitychange',()=>{if(!document.hidden)load()})
