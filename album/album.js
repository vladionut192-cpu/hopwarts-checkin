;(()=>{
const $=id=>document.getElementById(id)
const token=night.player(),api=(op,fields)=>night.ask('album'+op,{token,...fields})
let stream,scanTimer,ticket,mode='',busy=false,request=0,until=0
let latest,onlyKnown=false,opened
const share=()=>!night.demo&&$('photo').checked
const say=t=>$('notice').textContent=t
$('photoLine').hidden=!!night.demo
const blobs=new Map(),thumbs=new Map(),pending=new Set()
let chain=Promise.resolve()
async function cardPhoto(k){
 if(blobs.has(k))return blobs.get(k)
 const data=new FormData()
 for(const [key,val] of Object.entries({op:'albumPhoto',k,token}))data.set(key,val)
 const res=await fetch('https://hopwarts-api.vladionut192.workers.dev/cards',{method:'POST',body:data})
 if(!res.ok)return null
 const url=URL.createObjectURL(await res.blob())
 blobs.set(k,url)
 return url
}
function ownMini(c){
 try{
  const v=JSON.parse((night.demo?sessionStorage:localStorage).hopCardMini||'null')
  return v&&v.label===c.name?v.src:null
 }catch{return null}
}
// Cardul exact cum l-a făcut invitatul; fără portret, rama casei cu numele.
function face(c,big=false){
 const f=document.createElement('div'),house=night.houses[c.house]
 f.className='face'
 const ready=(c.k===latest?.me&&ownMini(c))||(big?blobs.get(c.k):thumbs.get(c.k))
 if(ready){const img=new Image();img.src=ready;img.alt='Cardul lui '+c.name;f.append(img);return f}
 f.style.setProperty('--crest','url("/quiz/banners/'+house+'.webp")')
 f.innerHTML='<i class="win"></i><i class="crest"></i><img alt="" src="/card/mini/'+house+'.webp"><b></b>'
 const label=f.querySelector('b');label.textContent=c.name.toLocaleUpperCase('ro')
 label.style.fontSize=Math.min(5.6,40/(c.name.length*.7))+'cqw'
 if(c.photo&&!big)queueThumb(c)
 return f
}
function queueThumb(c){
 if(thumbs.has(c.k)||pending.has(c.k))return
 pending.add(c.k)
 chain=chain.then(async()=>{
  try{
   const url=await cardPhoto(c.k)
   if(!url)return
   const img=new Image();img.src=url;await img.decode()
   const cv=document.createElement('canvas');cv.width=cv.height=360
   cv.getContext('2d').drawImage(img,0,0,360,360)
   thumbs.set(c.k,cv.toDataURL('image/webp',.85))
   document.querySelector('[data-k="'+c.k+'"] .face')?.replaceWith(face(c))
  }catch{}finally{pending.delete(c.k)}
 })
}
async function openCard(card){
 opened=card
 $('bigCard').replaceChildren(face(card,true))
 $('guest').textContent=card.name
 $('house').textContent=night.houses[card.house]||''
 $('cardView').showModal()
 if(!card.photo||(card.k===latest?.me&&ownMini(card)))return
 try{
  const url=await cardPhoto(card.k)
  if(!url||!$('cardView').open||opened!==card)return
  $('bigCard').replaceChildren(face(card,true))
 }catch{}
}
$('cardView').onclose=()=>{opened=null}
function render(v){
 latest=v
 $('count').textContent=v.cards.length+' / '+v.total+' cărți'
 $('bar').max=v.total;$('bar').value=v.cards.length
 const list=$('collection')
 list.replaceChildren()
 for(let k=0;k<v.total;k++){
  const c=v.cards.find(a=>a.k===k)
  if(!c&&onlyKnown)continue
  const slot=document.createElement(c?'button':'div')
  slot.className='slot'+(c?'':' mystery')
  if(c){
   slot.dataset.k=k
   slot.append(face(c))
   if(k===v.me){const me=document.createElement('em');me.className='me';me.textContent='Tu';slot.append(me)}
   slot.title=c.name+' · '+night.houses[c.house]
   slot.setAttribute('aria-label',(k===v.me?'Cardul tău · ':'')+slot.title)
   slot.onclick=()=>openCard(c)
  }else{
   const label=document.createElement('span')
   label.textContent=String(k+1).padStart(2,'0')
   slot.append(label)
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
