if(params.has('proiectie'))history.replaceState(null,'','?tv')
const projection=params.has('proiectie')||location.search==='?tv'
if(projection)window.opener=null
function leaveCeremony(){
 document.querySelector('main').hidden=true
 location.replace('/')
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
let meter,levels,voiceEnd=0
let lastCall,ctx,clips,enabled=false,sources=[],revision=-1,first=true,lastHouse=0,lastLine=0
function stop(){
 for(const s of sources)s.stop()
 sources=[]
}
// Muzica de fundal a ceremoniei: încet, în buclă, și mai încet cât vorbește Pălăria.
const MUSIC=0.14
let musicBuffer,musicGain,musicSource,musicTried=false
async function loadMusic(){
 if(musicTried)return
 musicTried=true
 try{
  const r=await fetch('/palaria/audio/fundal.mp3')
  if(r.ok)musicBuffer=await ctx.decodeAudioData(await r.arrayBuffer())
 }catch{}
}
function music(on){
 if(!ctx||!musicBuffer)return
 if(on&&!musicSource){
  musicGain=ctx.createGain();musicGain.gain.value=0
  musicGain.gain.setTargetAtTime(MUSIC,ctx.currentTime,1.2)
  musicSource=ctx.createBufferSource();musicSource.buffer=musicBuffer;musicSource.loop=true;musicSource.loopStart=.03;musicSource.loopEnd=musicBuffer.duration-.03
  musicSource.connect(musicGain).connect(ctx.destination);musicSource.start()
 }else if(!on&&musicSource){
  const src=musicSource,g=musicGain
  musicSource=null
  g.gain.setTargetAtTime(0,ctx.currentTime,.6)
  setTimeout(()=>{try{src.stop()}catch{}},3000)
 }
}
const generalLines=[4,5,6,7,9,10,11,13,14,8]
const phrases={
 4:'Hmm… ce avem noi aici?',
 5:'Interesant… foarte interesant.',
 6:'Văd curaj, dar și multă sete!',
 7:'Hmm… greu, greu de tot. Dar știu!',
 8:'Hmm… să vedem.',
 9:'Ooo… te știu eu pe tine!',
 10:'O minte ascuțită și un pahar gol.',
 11:'Nu te mai mișca. Mă concentrez.',
 13:'Foarte șiret!',
 14:'Hmm… deștept, dar urât.'
}
const welcomeCues=[[0,'Bine ați venit la Hopwarts!'],[5800,'Eu sunt Pălăria Magică.'],[10100,'Hmm… am văzut multe capete,'],[14900,'dar și mai multe halbe!'],[18500,'Apropiați-vă pe rând,'],[21800,'să vă citesc gândurile.']]
let spoken=null
function subtitle({intro,thinking,elapsed,revealMs}){
 const el=$('hatCaption')
 let text=''
 if(!state.question&&intro){
  const pos=(ctx.currentTime-introStart)*1000
  text=welcomeCues.findLast(([ms])=>pos>=ms)?.[1]||''
 }else if(!state.question&&thinking&&elapsed<revealMs){
  const timed=spoken&&spoken.at===state.at&&enabled
  const pos=timed?(ctx.currentTime-spoken.start)*1000:elapsed
  const general=timed?spoken.general:(!state.voice&&generalLines[(state.n-1)%generalLines.length])
  if(pos>=0){
   if(general)text=phrases[general]
   else text=state.captions?.findLast(([ms])=>pos>=ms)?.[1]||''
  }
 }
 if(el.textContent!==text)el.textContent=text
 el.hidden=!text
}

function play(i,delay=0,skip=0,gain=1){
 if(!enabled)return
 const s=ctx.createBufferSource()
 if(!meter){
  meter=ctx.createAnalyser();meter.fftSize=1024
  levels=new Uint8Array(meter.fftSize)
  meter.connect(ctx.destination)
 }
 voiceEnd=ctx.currentTime+delay+clips[i].duration-skip
 const level=ctx.createGain();level.gain.value=gain
 s.buffer=clips[i];s.connect(level).connect(meter);s.start(ctx.currentTime+delay,skip)
 if(i===12)introStart=ctx.currentTime+delay
 if(i===15||phrases[i])spoken={at:state.at,start:ctx.currentTime+delay-skip,general:i===15?null:i}
 sources.push(s)
 if(musicSource){
  const t=ctx.currentTime+delay
  musicGain.gain.setTargetAtTime(MUSIC*.3,t,.12)
  musicGain.gain.setTargetAtTime(MUSIC,t+clips[i].duration-skip+.3,.5)
 }
}
$('sound').onclick=async()=>{
 try{
  ctx??=new AudioContext()
  await ctx.resume()
  $('sound').disabled=true
  $('sound').textContent='Se pregătește vocea…'
  clips??=await Promise.all(Array.from({length:15},async(_,i)=>ctx.decodeAudioData(await (await fetch('/palaria/audio/'+i+'.mp3?v=2')).arrayBuffer())))
  if(!enabled)await hatAudio.load()
  await registerVoice(!enabled)
  enabled=!enabled
  stop()
  if(enabled)loadMusic();else{music(false);introUntil=0;if(finalVoice)speechSynthesis.cancel()}

  $('intro').hidden=!enabled
 }catch{$('sound').textContent='Reîncearcă activarea vocii'}
 finally{$('sound').disabled=false}
}
let introStart=0,introUntil=0,finalUntil=0,phase,finalStart=0,finalVoice
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
for(let i=0;i<36;i++){
 const c=document.createElement('i')
 c.style.cssText='left:'+(i%2?66+Math.random()*33:Math.random()*34)+'%;top:'+(6+Math.random()*46)+'%;--delay:-'+Math.random()*5+'s;--size:'+(0.35+Math.random()*.85)
 $('candles').append(c)
}
function finale(){
 finalStart=Date.now();finalUntil=finalStart+10500
 introUntil=0;stop()
 if(!enabled)return
 fanfare(3)
 const voice=window.speechSynthesis?.getVoices().find(v=>v.localService&&/^ro[-_]/i.test(v.lang))
 if(!voice)return
 finalVoice=new SpeechSynthesisUtterance('Casele au fost alese. Destinele au fost pecetluite. Iar acum… să înceapă competiția pentru Cupa Caselor!')
 Object.assign(finalVoice,{voice,lang:voice.lang,pitch:.74,rate:.93})
 speechSynthesis.speak(finalVoice)
}
function finish(){
 finalUntil=0
 if(finalVoice){speechSynthesis.cancel();finalVoice=null}
}
window.speechSynthesis?.getVoices()
$('intro').onclick=()=>{stop();play(12);introUntil=Date.now()+clips[12].duration*1000}
$('replay').onclick=()=>{stop();play(state.h)}
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
document.addEventListener('fullscreenchange',()=>{$('full').textContent=document.fullscreenElement?'Ieși din ecran complet':'Ecran complet'})
let songTimer
function draw(v){
 if(first){
  $('access').hidden=true
  document.title=projection?'Proiecție · Hopwarts':'Pălăria magică · Hopwarts'
  document.querySelector('main').hidden=false
  document.querySelector('nav').hidden=projection
 }
 const next=v.event.phase
 if(phase==='hat'&&next==='games'&&!v.question)finale()
 phase=next
 if(next!=='games'||v.question||(lastCall!==v.at&&lastCall!=null)||Date.now()>=finalUntil)finish()
 const showHat=!v.question&&(phase==='hat'||finalUntil>0||(['games','pause'].includes(phase)&&v.at>0&&v.now-v.at<(v.revealMs||4900)+5100))
 if(v.at!==lastCall&&lastCall!=null)introUntil=0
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
   const tv=$('quizTV'),done=q.stage==='done'
   tv.dataset.stage=q.stage
   const teams=q.tiebreak?q.houses:[q.target]
   tv.style.setProperty('--quizTone',teams.length===1?tones[teams[0]]:'#ac803a')
   const art=domainArt[q.category]
   tv.style.setProperty('--sceneArt',art?'url(/quiz/domains/'+art+'.webp)':'url(/palaria/sala.webp)')
   tv.replaceChildren()
   const line=(tag,text,parent=tv)=>{
    const el=document.createElement(tag)
    el.textContent=text
    parent.append(el)
    return el
   }
   const seals=line('section','')
   seals.className='tvSeals'
   for(const h of teams){
    const img=document.createElement('img')
    img.alt='';img.src='/palaria/crest/'+'GSRH'[h]+'.webp'
    seals.append(img)
   }
   line('small',q.tiebreak?q.houses.map(h=>H[h]).join(' · '):'Runda '+(q.i+1)+' / '+q.total+'  ✦  Răspunde '+H[q.target])
   if(!done)line('b','').id='tvTime'
   if(q.category)line('small',q.category)
   line('h1',q.stage==='vote'?'Trei case aleg domeniul':q.stage==='wait'?'Pregătiți-vă!':q.question)
   const grid=q.choices?.length?line('div',''):null
   for(const [i,v] of (q.choices||[]).entries()){
    const item=line('p','ABCD'[i]+' · '+v+(done&&!q.tiebreak?'  ('+q.votes[i]+')':''),grid)
    if(q.stage==='vote'&&domainArt[v]){
     item.className='domain'
     item.style.setProperty('--art','url(/quiz/domains/'+domainArt[v]+'.webp)')
    }
    if(i===q.right){item.className='correct';item.textContent+=' ✓'}
    else if(i===q.winner)item.className='incorrect'
   }
   if(done&&q.tiebreak)line('h2',q.survivors.length===1?H[q.survivors[0]]+' · +1 la validare':'Continuă · '+q.survivors.map(h=>H[h]).join(' · '))
   else if(done)line('h2',(q.winner==null?(q.received?'Egalitate':'Fără răspuns'):H[q.target]+' a ales '+'ABCD'[q.winner])+' · '+(q.delta>0?'+':'')+q.delta+' p.')

  }
  night.update(v.event,v.now,v.scores)
 }
 const version=v.rev+'-'+v.event.rev
 if(version!==revision){
  revision=version
  if(v.at!==lastCall){lastHouse=lastLine=0;stop();lastCall=v.at}
  if(first&&v.at&&v.now-v.at>=(v.revealMs||4900))lastHouse=lastLine=v.at
  first=false
 }
 const stamp=v.counts.join('-')
 if($('totals').dataset.stamp!==stamp){
  $('totals').dataset.stamp=stamp
  $('totals').innerHTML=H.map((h,i)=>'<div style="--tone:'+tones[i]+'"><img alt="" src="/palaria/crest/'+'GSRH'[i]+'.webp"><span>'+h+'</span><b>'+v.counts[i]+'</b></div>').join('')
 }
 $('count').textContent=v.total?v.counts.reduce((a,b)=>a+b,0)+' / '+v.total+' repartizați':'Ceremonia începe în curând'
 if($('upNext'))$('upNext').textContent=v.next?.length?'Se pregătesc  ✦  '+v.next.join('  ·  '):''
 music(enabled&&(phase==='hat'||!!finalUntil))
 tick()
}
function formName(){
 clearTimeout(cleanup)
 $('sparks').replaceChildren()
 if(reduced)return
 const range=document.createRange()
 range.selectNodeContents($('name'))
 const rect=range.getBoundingClientRect?.()
 if(!rect)return
 for(let i=0;i<60;i++){
  const mote=document.createElement('span')
  mote.className='mote'
  mote.style.cssText='left:'+(rect.x+Math.random()*rect.width)+'px;top:'+(rect.y+Math.random()*rect.height)+'px;--x:'+(Math.random()-.5)*68+'vw;--y:'+(Math.random()-.7)*48+'vh'
  $('sparks').append(mote)
 }
}
let hold=0,scene='',fire=0
// Align each expression to the server clock even when the TV joins mid-announcement.
let shot=null,shotAt=null
function expression(id,at,ms){
 const next=id?$(id):null
 if(next!==shot||at!==shotAt){
  if(shot){shot.pause();shot.classList.remove('on')}
  shot=next
  shotAt=at
  if(shot&&!shot.error){
   shot.currentTime=Math.max(0,ms/1000)
   shot.play().catch(()=>{})
  }
 }
 const ready=!!shot&&!shot.error&&!shot.paused&&shot.readyState>=2
 if(shot)shot.classList.toggle('on',ready)
 return ready
}
function lipSync(visible,speaking){
 const talk=$('hatTalk'),idle=$('hatIdle')
 if(!visible){$('figure').classList.remove('talking');if(!talk.paused)talk.pause();if(!idle.paused)idle.pause();hold=0;return}
 if(idle.paused)idle.play().catch(()=>{})
 if(speaking&&meter&&ctx.currentTime<voiceEnd){
  meter.getByteTimeDomainData(levels)
  if(levels.some(x=>Math.abs(x-128)>5))hold=Date.now()+175
 }
 const talking=speaking&&(!enabled||(!introUntil&&state.speaker&&state.speaker!==device)||hold>Date.now())
 $('figure').classList.toggle('talking',talking)
 if(talking&&talk.paused)talk.play().catch(()=>{})
 if(!talking&&!talk.paused)talk.pause()
}
function tick(){
 if(!state)return
 if(state.question&&$('tvTime')){
  const q=state.question
  const stop=q.stage==='vote'?q.voteEnd:q.stage==='wait'?q.start:q.end
  const left=Math.max(0,(stop-Date.now()-offset)/1000)
  const duration=q.stage==='vote'?10:q.stage==='wait'?(q.tiebreak&&!q.i?15:3):q.sec
  const timer=$('tvTime')
  timer.textContent=Math.ceil(left)+' s'
  timer.style.setProperty('--remaining',Math.min(1,left/(duration||8))*360+'deg')
  timer.classList.toggle('urgent',left<=3)
 }
 const {n,at,label,h}=state,elapsed=Date.now()+offset-at
 const revealMs=state.revealMs||4900,shotStart=revealMs-1700
 const audible=!state.speaker||state.speaker===device
 const end=finalUntil>0
 const visible=!document.body.classList.contains('television')
 const intro=visible&&!end&&Date.now()<introUntil
 const active=visible&&!end&&!intro&&n>0&&elapsed<revealMs+5100
 const reveal=active&&elapsed>=revealMs&&h!=null,thinking=active&&!reveal
 subtitle({intro,thinking,elapsed,revealMs})
 const current=!visible?'cup':end?'final':intro?'intro':reveal?'reveal':thinking?'thinking':'wait'
 const age=Date.now()-finalStart
 const changed=scene!==current
 if(changed){
  scene=current;document.body.dataset.scene=scene
  if(scene==='final')fire=0
  if(scene==='thinking')$('hatTalk').currentTime=0
 }
 if(end&&age>=fire*1450&&fire<6){
  if(!reduced)magic.burst($('totals').children[fire%4]?.querySelector('img'),fire%4)
  fire++
 }
 $('intro').hidden=!enabled||phase!=='hat'||!visible||end||active||intro
 $('replay').hidden=!enabled||!reveal
 $('opening').hidden=!intro||introUntil-Date.now()<20000
 $('figure').hidden=end||!visible||!$('opening').hidden
 $('name').textContent=end?(age<4000?'Casele au fost alese.':'Să înceapă competiția pentru'):intro?'Bun venit la Hopwarts!':active?label:'Pălăria magică'
 $('name').classList.toggle('long',$('name').textContent.length>25)
 if(changed&&thinking)formName()
 $('figure').classList.toggle('thinking',thinking)
 document.body.classList.toggle('suspense',thinking&&elapsed>shotStart)
 const verdictShot=active&&elapsed>=shotStart&&elapsed<revealMs+1000
 const funny=thinking&&n%3===0&&elapsed>=0&&elapsed<shotStart
 const suspense=thinking&&elapsed<0
 const acting=expression(verdictShot?'hatVerdict':funny?'hatFunny':suspense?'hatSuspense':null,
  at,verdictShot?elapsed-shotStart:suspense?elapsed+1200:elapsed)
 const medal=reveal&&(!acting||!$('crest').hidden)
 lipSync(!$('figure').hidden&&!medal,!acting&&(thinking||intro))
 $('verdict').textContent=end?(age<4000?'Destinele au fost pecetluite.':'Cupa Caselor'):reveal?H[h]:''
 $('crest').hidden=!medal
 $('hatLive').hidden=medal
 if(reveal){if(document.body.dataset.house!==String(h))document.body.dataset.house=h}
 else delete document.body.dataset.house
 if(reveal&&lastHouse!==at){
  lastHouse=at
  if(elapsed<revealMs+4100){if(audible)play(h,.25);if(audible&&elapsed<revealMs+1700)fanfare(h);magic.burst($('figure'),h);setTimeout(()=>magic.burst($('verdict'),h),350);shower(h)}
 }
 if(reveal&&$('crest').dataset.house!==String(h)){
  $('crest').src='/palaria/crest/'+'GSRH'[h]+'.webp'
  $('crest').dataset.house=h
 }
 if(audible&&thinking&&elapsed<revealMs&&elapsed>=revealMs-(state.voice?550:1400)&&lastRiser!==at){lastRiser=at;riser((revealMs-elapsed)/1000)}
 if(audible&&thinking&&elapsed>=(state.voice?-2200:0)&&lastLine!==at){
  lastLine=at
  if(state.voice){
   if(enabled)hatAudio.decode(ctx,state.voice).then(clip=>{
    if(!enabled||state.at!==at||lastCall!==at)return
    const delay=(at-Date.now()-offset)/1000
    // Dacă TV-ul a aflat târziu, sare peste început ca replica să se termine înaintea casei.
    const skip=Math.max(0,clip.duration+.1-delay-revealMs/1000)
    if(skip>clip.duration-1)return
    clips[15]=clip
    play(15,Math.max(0,delay),skip,hatAudio.gain)
   }).catch(()=>{
    // Fără replica personală se aude una generală, nu liniște până la casă.
    $('sound').textContent='Replică personală indisponibilă. Reîncarcă pagina.'
    if(enabled&&state.at===at&&Date.now()+offset-at<revealMs-clips[8].duration*1000)play(8,Math.max(0,(at-Date.now()-offset)/1000))
   })
   return
  }
  const i=generalLines[(n-1)%generalLines.length]
  if(enabled&&elapsed+clips[i].duration*1000<4850)play(i)
  else if(enabled&&elapsed+clips[8].duration*1000<4850)play(8)
 }
}
// Efecte sonore pentru anunț, generate pe loc: tensiune înainte, lovitură și clopoței la dezvăluire.
const SFX=0.5
function noise(seconds){
 const b=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*seconds),ctx.sampleRate),d=b.getChannelData(0)
 for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1
 const n=ctx.createBufferSource();n.buffer=b;return n
}
function riser(seconds){
 if(!enabled||seconds<.3)return
 const t=ctx.currentTime,end=t+seconds
 const n=noise(seconds+.1),f=ctx.createBiquadFilter(),g=ctx.createGain()
 f.type='bandpass';f.Q.value=2.5
 f.frequency.setValueAtTime(300,t);f.frequency.exponentialRampToValueAtTime(5200,end)
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(SFX*.35,end-.03);g.gain.linearRampToValueAtTime(0,end)
 n.connect(f).connect(g).connect(ctx.destination);n.start(t);n.stop(end+.05)
 // tremolo de tobă mică, din ce în ce mai deasă
 const o=ctx.createOscillator(),og=ctx.createGain(),lfo=ctx.createOscillator(),lg=ctx.createGain()
 o.type='triangle';o.frequency.setValueAtTime(82,t);o.frequency.linearRampToValueAtTime(110,end)
 lfo.frequency.setValueAtTime(9,t);lfo.frequency.linearRampToValueAtTime(22,end)
 lg.gain.value=SFX*.14;og.gain.setValueAtTime(0,t);og.gain.linearRampToValueAtTime(SFX*.16,end-.05);og.gain.linearRampToValueAtTime(0,end)
 lfo.connect(lg).connect(og.gain);o.connect(og).connect(ctx.destination)
 o.start(t);lfo.start(t);o.stop(end+.05);lfo.stop(end+.05)
}
function fanfare(h){
 if(!enabled)return
 const t=ctx.currentTime
 // lovitura gravă
 const o=ctx.createOscillator(),g=ctx.createGain()
 o.frequency.setValueAtTime(120,t);o.frequency.exponentialRampToValueAtTime(38,t+.5)
 g.gain.setValueAtTime(SFX*.9,t);g.gain.exponentialRampToValueAtTime(.001,t+.9)
 o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+1)
 const n=noise(.5),nf=ctx.createBiquadFilter(),ng=ctx.createGain()
 nf.type='lowpass';nf.frequency.value=900
 ng.gain.setValueAtTime(SFX*.4,t);ng.gain.exponentialRampToValueAtTime(.001,t+.45)
 n.connect(nf).connect(ng).connect(ctx.destination);n.start(t)
 // clopoței: un acord diferit pentru fiecare casă
 const chord=[[523.25,659.25,783.99,1046.5],[440,523.25,659.25,880],[587.33,739.99,880,1174.7],[493.88,622.25,739.99,987.77]][h]||[523.25,659.25,783.99,1046.5]
 chord.concat(chord[3]*1.5,chord[3]*2).forEach((f,k)=>{
  const at=t+.06+k*.085
  for(const [mult,vol,decay] of [[1,.16,1.6],[2.76,.05,.7],[5.4,.02,.35]]){
   const b=ctx.createOscillator(),bg=ctx.createGain()
   b.frequency.value=f*mult
   bg.gain.setValueAtTime(0,at);bg.gain.linearRampToValueAtTime(SFX*vol,at+.008);bg.gain.exponentialRampToValueAtTime(.0005,at+decay)
   b.connect(bg).connect(ctx.destination);b.start(at);b.stop(at+decay+.05)
  }
 })
 // sclipiri
 const sh=noise(1.8),sf=ctx.createBiquadFilter(),sg=ctx.createGain()
 sf.type='highpass';sf.frequency.value=6500
 sg.gain.setValueAtTime(0,t);sg.gain.linearRampToValueAtTime(SFX*.1,t+.15);sg.gain.exponentialRampToValueAtTime(.0005,t+1.7)
 sh.connect(sf).connect(sg).connect(ctx.destination);sh.start(t)
}
let lastRiser=0
// Ploaie de steluțe în culoarea casei, la anunț.
let cleanup
function shower(h){
 const box=$('sparks');if(!box||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 box.replaceChildren()
 for(let k=0;k<46;k++){
  const i=document.createElement('i')
  i.style.cssText='left:'+Math.random()*100+'%;--w:'+(1+Math.random()*2.4)+'vh;--t:'+(2.6+Math.random()*2.6)+'s;--d:'+Math.random()*1.6+'s;--c:'+(k%3?'#ffe9b0':magic.palette[h])
  box.append(i)
 }
 clearTimeout(cleanup);cleanup=setTimeout(()=>box.replaceChildren(),7500)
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
