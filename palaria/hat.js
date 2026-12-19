if(params.has('proiectie'))history.replaceState(null,'','?tv')
const projection=params.has('proiectie')||location.search==='?tv'
if(projection)window.opener=null
function leaveCeremony(){
 document.querySelector('main').hidden=true
 location.replace('/seara/')
}
function accessError(e){
 if(e.message==='Sesiune expirată.'){sessionStorage.removeItem('hostKey');sessionStorage.removeItem('testNight');location.replace('/director/?expirat');return}
 if(e.message==='Acces rezervat organizatorului.'){
  sessionStorage.removeItem('hostKey')
  leaveCeremony()
 }else $('access').textContent='Conexiune întreruptă. Reîncercăm…'
}
const device=crypto.randomUUID()
async function registerVoice(on){
 await api('hatSpeaker',{device,enabled:on})
 $('sound').textContent=on?'Oprește vocea pe TV':'Activează vocea pe TV'
}
const tones=['#b63c38','#2b925a','#426bb3','#cc8b28']
let lastCall,ctx,clips,enabled=false,sources=[],revision=-1,first=true,lastHouse=0,lastLine=0
function stop(){
 for(const s of sources)s.stop()
 sources=[]
}
function play(i,delay=0){
 if(!enabled)return
 const s=ctx.createBufferSource()
 s.buffer=clips[i];s.connect(ctx.destination);s.start(ctx.currentTime+delay)
 sources.push(s)
}
$('sound').onclick=async()=>{
 try{
  ctx??=new AudioContext()
  await ctx.resume()
  $('sound').disabled=true
  $('sound').textContent='Se pregătește vocea…'
  clips??=await Promise.all(Array.from({length:13},async(_,i)=>ctx.decodeAudioData(await (await fetch('/palaria/audio/'+i+'.mp3')).arrayBuffer())))
  await registerVoice(!enabled)
  enabled=!enabled
  stop()

  $('intro').hidden=!enabled
 }catch{$('sound').textContent='Reîncearcă activarea vocii'}
 finally{$('sound').disabled=false}
}
$('intro').onclick=()=>{stop();play(12)}
$('replay').onclick=()=>{stop();play(state.h)}
$('full').onclick=()=>document.documentElement.requestFullscreen()
let songTimer
function draw(v){
 if(first){
  $('access').hidden=true
  document.title=projection?'Proiecție · Hopwarts':'Pălăria magică · Hopwarts'
  document.querySelector('main').hidden=false
  document.querySelector('nav').hidden=projection
 }
 const showHat=v.event.phase==='hat'||(v.at>0&&v.now-v.at<12500)
 if(projection){
  document.body.classList.toggle('television',!showHat)
  if(!$('cupTV').dataset.ready){$('cupTV').src='/clasament/?tv';$('cupTV').dataset.ready='1'}
  $('cupTV').hidden=!!showHat||!!v.question
  const banner=$('songTV')
  clearTimeout(songTimer)
  banner.hidden=!v.song||!!showHat||!!v.question||!!(v.event.midnight&&Math.abs(v.event.midnight-v.now)<15000)
  if(!banner.hidden){
   banner.querySelector('b').textContent=v.song.title
   banner.querySelector('span').textContent='Propusă de '+v.song.by+' · '+H[v.song.house]+' · ♥ '+v.song.votes
   songTimer=setTimeout(()=>banner.hidden=true,Math.max(0,v.song.until-v.now))
  }
  $('quizTV').hidden=!v.question
  if(v.question){
   const q=v.question
   $('quizTV').innerHTML='<small>Quiz · '+(q.i+1)+' / 15</small><h1></h1><h2></h2>'
   $('quizTV').querySelector('h1').textContent=q.text
   $('quizTV').querySelector('h2').textContent=q.answer||''
  }
  night.update(v.event,v.now,v.scores)
 }
 const version=v.rev+'-'+v.event.rev
 if(version!==revision){
  revision=version
  if(v.at!==lastCall){lastHouse=lastLine=0;stop();lastCall=v.at}
  if(first&&v.at&&v.now-v.at>=4900)lastHouse=lastLine=v.at
  first=false
 }
 $('totals').innerHTML=H.map((h,i)=>'<div style="--tone:'+tones[i]+'">'+h+'<b>'+v.counts[i]+'</b></div>').join('')
 $('count').textContent=v.total?v.counts.reduce((a,b)=>a+b,0)+' din '+v.total+' repartizați':'Ceremonia începe în curând'
 tick()
}
function tick(){
 if(!state)return
 const {n,at,label,h}=state,elapsed=Date.now()+offset-at
 const audible=!state.speaker||state.speaker===device
 const reveal=n>0&&elapsed>=4900&&h!=null,thinking=n>0&&!reveal

 $('replay').hidden=!enabled||!reveal
 $('name').textContent=n?label:'Pălăria magică'
 $('figure').classList.toggle('thinking',thinking)
 $('verdict').textContent=reveal?H[h]:thinking?'Să vedem…':''
 $('crest').hidden=reveal===false
 $('figure').firstElementChild.hidden=reveal
 document.body.style.setProperty('--glow',reveal?tones[h]:'#a34c0c')
 if(reveal&&elapsed<30000){if(document.body.dataset.house!==String(h))document.body.dataset.house=h}
 else delete document.body.dataset.house
 if(reveal&&lastHouse!==at){
  lastHouse=at
  if(elapsed<9000){if(audible)play(h);magic.burst($('figure'),h);setTimeout(()=>magic.burst($('verdict'),h),350);shower(h)}
 }
 if(reveal&&$('crest').dataset.house!==String(h)){
  $('crest').src='/palaria/crest/'+'GSRH'[h]+'.webp'
  $('crest').dataset.house=h
 }
 if(audible&&thinking&&elapsed>=0&&lastLine!==at){
  lastLine=at
  const i=4+(n-1)%8
  if(enabled&&elapsed+clips[i].duration*1000<4850)play(i)
  else if(enabled&&elapsed+clips[8].duration*1000<4850)play(8)
 }
}
// Ploaie de steluțe în culoarea casei, la anunț.
function shower(h){
 const box=$('sparks');if(!box||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 box.replaceChildren()
 for(let k=0;k<46;k++){
  const i=document.createElement('i')
  i.style.cssText='left:'+Math.random()*100+'%;--w:'+(1+Math.random()*2.4)+'vh;--t:'+(2.6+Math.random()*2.6)+'s;--d:'+Math.random()*1.6+'s;--c:'+(k%3?'#ffe9b0':magic.palette[h])
  box.append(i)
 }
 setTimeout(()=>box.replaceChildren(),7500)
}
// Butoanele apar doar când miști mouse-ul; pe TV ecranul rămâne curat.
let idleTimer
function wake(){
 document.body.classList.remove('idle')
 clearTimeout(idleTimer)
 idleTimer=setTimeout(()=>document.body.classList.add('idle'),3500)
}
for(const type of ['mousemove','pointerdown','keydown'])addEventListener(type,wake)
wake()
if(!admin)leaveCeremony()
else if(!projection)location.replace('/director/')
else {
 connect('hat',draw,{fields:{projection:true},onError:accessError})
 setInterval(tick,100)
 setInterval(()=>{if(enabled)registerVoice(true).catch(()=>{$('sound').textContent='Reconectare voce…'})},6000)
 window.addEventListener('pagehide',()=>{
  if(enabled)fetch('https://hopwarts-api.vladionut192.workers.dev/play',{method:'POST',keepalive:true,body:JSON.stringify({admin,demo:night.demo,op:'hatSpeaker',device,enabled:false})}).catch(()=>{})
 })
}
