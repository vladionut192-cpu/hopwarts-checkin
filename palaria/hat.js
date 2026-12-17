if(params.has('proiectie'))history.replaceState(null,'','?tv')
const projection=params.has('proiectie')||location.search==='?tv'
if(projection)window.opener=null
function leaveCeremony(){
 document.querySelector('main').hidden=true
 location.replace('/quiz/')
}
function accessError(e){
 if(e.message==='Sesiune expirată.'){sessionStorage.removeItem('hostKey');sessionStorage.removeItem('testNight');location.replace('/director/?expirat');return}
 if(e.message==='Acces rezervat organizatorului.'){
  sessionStorage.removeItem('hostKey')
  leaveCeremony()
 }else $('access').textContent='Conexiune întreruptă. Reîncercăm…'
}
const tones=['#b63c38','#2b925a','#426bb3','#cc8b28']
let ctx,clips,enabled=false,sources=[],revision=-1,first=true,lastHouse=0,lastLine=0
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
  clips??=await Promise.all(Array.from({length:13},async(_,i)=>ctx.decodeAudioData(await (await fetch('audio/'+i+'.mp3')).arrayBuffer())))
  enabled=!enabled
  stop()
  $('sound').textContent=enabled?'Oprește vocea':'Activează vocea'
  $('intro').hidden=!enabled
 }catch{$('sound').textContent='Reîncearcă activarea vocii'}
 finally{$('sound').disabled=false}
}
$('intro').onclick=()=>{stop();play(12)}
$('replay').onclick=()=>{stop();play(state.h)}
$('full').onclick=()=>document.documentElement.requestFullscreen()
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
  lastHouse=lastLine=0
  stop()
  if(!projection){
   $('host').hidden=false
   $('setup').hidden=v.locked||v.total>0
   $('lock').hidden=!v.locked
   $('call').hidden=v.locked||v.n>=v.total
   $('settings').hidden=v.locked||!v.total||v.n>0
   $('extra').replaceChildren()
   const late=['games','pause'].includes(v.event.phase)&&!v.event.current
   $('late').hidden=!late||v.ids.length===v.names.length
   $('lock').hidden=!v.locked||late
   $('list').replaceChildren()
   $('pick').replaceChildren()
   const ids=v.names.map((_,k)=>k).sort((a,b)=>v.names[a].localeCompare(v.names[b],'ro'))
   for(const k of ids){
    if(!v.ids.includes(k))$('extra').add(new Option(v.names[k],k))
    if(!v.total){
     const label=document.createElement('label'),box=document.createElement('input')
     box.type='checkbox';box.value=k;box.checked=v.connected.includes(k)
     label.append(box,v.names[k]);$('list').append(label)
    }else if(v.ids.includes(k)&&!v.seen.includes(k))$('pick').add(new Option(v.names[k],k))
   }
  }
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
 const reveal=n>0&&elapsed>=4900&&h!=null,thinking=n>0&&!reveal
 $('announce').disabled=!!n&&elapsed<7600
 $('replay').hidden=!enabled||!reveal
 $('name').textContent=n?label:'Pălăria magică'
 $('figure').classList.toggle('thinking',thinking)
 $('verdict').textContent=reveal?H[h]:thinking?'Să vedem…':''
 $('crest').hidden=reveal===false
 $('figure').firstElementChild.hidden=reveal
 document.body.style.setProperty('--glow',reveal?tones[h]:'#a34c0c')
 if(reveal&&lastHouse!==at){
  lastHouse=at
  if(elapsed<9000){play(h);magic.burst($('figure'),h)}
 }
 if(reveal&&$('crest').dataset.house!==String(h)){
  $('crest').src='/clasament/'+'GSRH'[h]+'.png'
  $('crest').dataset.house=h
 }
 if(thinking&&elapsed>=0&&lastLine!==at){
  lastLine=at
  const i=4+(n-1)%8
  if(enabled&&elapsed+clips[i].duration*1000<4850)play(i)
  else if(elapsed<3000)play(5)
 }
}
if(!admin)leaveCeremony()
const act=admin&&connect('hat',draw,{fields:{projection},onError:accessError})
setInterval(tick,100)
for(const name of ['all','none'])$(name).onclick=()=>document.querySelectorAll('#list input').forEach(b=>b.checked=name==='all')
$('plan').onclick=()=>{
 const ids=Array.from(document.querySelectorAll('#list input:checked'),b=>Number(b.value))
 if(!ids.length)return alert('Selectează cel puțin un invitat.')
 if(confirm('Pregătesc casele pentru '+ids.length+' invitați?'))act('hatPlan',{ids,rev:state.rev})
}
$('announce').onclick=()=>act('hatCall',{rev:state.rev,k:Number($('pick').value)})
$('clear').onclick=()=>{if(confirm('Refaci lista invitaților?'))act('hatClear',{rev:state.rev})}

$('addLate').onclick=()=>{if(confirm('Anunți casa pentru '+$('extra').selectedOptions[0].text+'?'))act('hatLate',{rev:state.rev,k:Number($('extra').value)})}
$('absent').onclick=()=>{if(confirm('Scoți persoana din listă? O vei putea repartiza după ceremonie.'))act('hatAbsent',{rev:state.rev,k:Number($('pick').value)})}
