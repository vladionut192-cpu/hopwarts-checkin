;(()=>{
const $=id=>document.getElementById(id)
const token=night.player(),api=(op,fields)=>night.ask('album'+op,{token,...fields})
let stream,scanTimer,ticket,photoUrl,mode='',busy=false,request=0,until=0
let latest,onlyKnown=false,opened
const share=()=>!night.demo&&$('photo').checked
const say=t=>$('notice').textContent=t
$('photoLine').hidden=!!night.demo
async function openCard(card){
 opened=card
 $('emblem').style.backgroundImage='url("/quiz/banners/'+night.houses[card.house]+'.webp")'
 $('emblem').hidden=false
 $('portrait').hidden=true
 $('guest').textContent=card.name
 $('house').textContent=night.houses[card.house]||''
 $('cardView').showModal()
 if(!card.photo)return
 const data=new FormData()
 for(const [key,val] of Object.entries({op:'albumPhoto',k:card.k,token}))data.set(key,val)
 try{
  const res=await fetch('https://hopwarts-quiz-2027.vladionutz.chatgpt.site/cards',{method:'POST',body:data})
  if(!res.ok)return
  const blob=await res.blob()
  if(!$('cardView').open||opened!==card)return
  $('emblem').hidden=true
  photoUrl=URL.createObjectURL(blob);$('portrait').src=photoUrl;$('portrait').hidden=false
 }catch{}
}
$('cardView').onclose=()=>{opened=null;if(photoUrl)URL.revokeObjectURL(photoUrl)}
function render(v){
 latest=v
 $('count').textContent=v.cards.length+' / '+v.total+' cărți'
 $('bar').max=v.total;$('bar').value=v.cards.length
 const list=$('collection')
 list.replaceChildren()
 for(let k=0;k<v.total;k++){
  const c=v.cards.find(a=>a.k===k),slot=document.createElement(c?'button':'div'),label=document.createElement('span')
  if(!c&&onlyKnown)continue
  slot.className='slot'
  if(c)slot.dataset.house=c.house
  label.textContent=c?(k===v.me?'Tu':c.name):String(k+1).padStart(2,'0')
  slot.append(label)
  if(c){
   slot.style.setProperty('--crest','url("/quiz/banners/'+night.houses[c.house]+'.webp")')
   slot.title=c.name+' · '+night.houses[c.house]
   slot.onclick=()=>openCard(c)
  }
  list.append(slot)
 }
 if(ticket&&ticket.code===v.ticket?.code)return
 ticket=v.ticket
 $('ticket').hidden=!ticket;$('make').hidden=!!ticket
 $('photoLine').hidden=!!night.demo||!!mode||!!ticket
 if(ticket&&mode==='')show('offer')
 if(ticket){
  until=Date.now()+ticket.until-v.now
  const qr=qrcode(0,'M');qr.addData('HOP-'+ticket.code);qr.make()
  $('qr').innerHTML=qr.createSvgTag(6,24)
  $('digits').textContent=ticket.code;tick()
 }
}
function filter(known){
 onlyKnown=known
 $('known').setAttribute('aria-pressed',String(known))
 $('all').setAttribute('aria-pressed',String(!known))
 if(latest)render(latest)
}
$('known').onclick=()=>filter(true)
$('all').onclick=()=>filter(false)
function stop(){
 request++
 clearTimeout(scanTimer)
 stream?.getTracks().forEach(t=>t.stop());stream=null
 $('camera').hidden=true
}
function show(next){
 stop();mode=next
 $('offer').hidden=mode!=='offer';$('reader').hidden=mode!=='reader'
 $('actions').hidden=!!mode
 if(!mode)$('photo').checked=false
 $('photoLine').hidden=!!night.demo||!!mode||!!ticket
}
async function run(op,fields={}){
 if(busy)return
 busy=true
 $('actions').inert=true
 try{
  const v=await api(op,fields)
  if(v.invalid){$('pin').value='';show('');say('Cod invalid, expirat sau folosit. Cere un cod nou.');return}
  if(op==='State'&&ticket&&v.ticket?.code===ticket.code&&mode==='offer'){until=Date.now()+ticket.until-v.now;return}
  const received=mode==='offer'&&ticket&&!v.ticket?v.received:null
  render(v)
  if(v.found!=null||received!=null){
   show('');$('pin').value=''
   const card=v.cards.find(a=>a.k===(v.found??received))
   say('Schimb reușit! Tu și '+card.name+' aveți acum ambele cărți.');openCard(card)
  }else if(op==='Cancel')show('')
  else if(op==='State'&&mode==='offer'&&!ticket){show('');say('Cod folosit sau expirat.')}
 }catch(e){
  if(op==='Collect'||op==='Ticket')show('')
  say(e.message)
 }
 finally{busy=false;$('actions').inert=false}
}
function tick(){
 if(!ticket||mode!=='offer')return
 const left=Math.ceil((until-Date.now())/1000)
 $('expires').textContent=(ticket.photo?'Cu portret':'Fără portret')+' · '+Math.max(0,left)+' s'
 if(left<=0){$('ticket').hidden=true;run('State')}
}
setInterval(tick,500)
setInterval(()=>{if(mode==='offer'&&ticket&&!document.hidden)run('State')},2000)
$('show').onclick=()=>{if(busy)return;say('');show('offer');if(ticket)run('State');else run('Ticket',{photo:share()})}
$('close').onclick=()=>{if(busy)return;if(ticket)run('Cancel');else show('')}
$('make').onclick=()=>{say('');run('Ticket',{photo:$('photo').checked&&!night.demo})}
$('stop').onclick=()=>show('')
function collect(code){if(busy)return;stop();$('cameraHint').textContent='';say('');run('Collect',{code,photo:share()})}
$('manual').onsubmit=e=>{e.preventDefault();collect($('pin').value)}
$('scan').onclick=async()=>{
 if(busy)return
 say('');show('reader')
 $('cameraHint').textContent='Îndreaptă camera spre codul celuilalt invitat.'
 const n=++request
 try{
  if(!window.jsQR)await new Promise((ok,no)=>{const s=document.createElement('script');s.src='/album/scanner.js';s.onload=ok;s.onerror=no;document.head.append(s)})
  const src=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'},audio:false})
  if(n!==request||mode!=='reader'||document.hidden){src.getTracks().forEach(t=>t.stop());return}
  stream=src
  const video=$('camera'),c=document.createElement('canvas'),ctx=c.getContext('2d',{willReadFrequently:true})
  video.srcObject=src;video.hidden=false;await video.play()
  function scan(){
   if(stream!==src)return
   if(video.videoWidth){
    c.width=420;c.height=Math.round(420*video.videoHeight/video.videoWidth)
    ctx.drawImage(video,0,0,c.width,c.height)
    const result=jsQR(ctx.getImageData(0,0,c.width,c.height).data,c.width,c.height)
    if(result&&/^HOP-\d{8}$/.test(result.data)){collect(result.data.slice(4));return}
   }
   scanTimer=setTimeout(scan,175)
  }
  scan()
 }catch{if(n!==request)return;stop();$('cameraHint').textContent='Camera nu este disponibilă. Folosește codul scris.'}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();if(mode==='reader')show('')}else if(!busy)run('State')})
window.addEventListener('pagehide',stop)
run('State')
})()
