;(()=>{
const $=id=>document.getElementById(id)
const token=night.player(),api=(op,fields)=>night.ask('album'+op,{token,...fields})
let stream,scanTimer,ticket,mode='',busy=false,request=0,until=0
let latest,onlyKnown=false,opened,page=0
const small=matchMedia('(max-width:480px)')
const size=()=>small.matches?6:8
let playing=true
window.addEventListener('hopnight',({detail})=>{
 const next=detail.phase==='games'
 if(playing===next)return
 playing=next
 if(!playing)show('')
 $('actions').hidden=!playing||!!mode
 if(playing)run('State')
})
const share=()=>true
const say=t=>$('notice').textContent=t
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
async function openCard(card,award=''){
 $('prize').hidden=!award
 $('prize').textContent=award
 opened=card
 $('bigCard').replaceChildren(face(card,true))
 $('guest').textContent=card.name
 $('house').textContent=night.houses[card.house]||''
 if(!$('cardView').open)$('cardView').showModal()
 if(!card.photo||(card.k===latest?.me&&ownMini(card)))return
 try{
  const url=await cardPhoto(card.k)
  if(!url||!$('cardView').open||opened!==card)return
  $('bigCard').replaceChildren(face(card,true))
 }catch{}
}
$('cardView').onclose=()=>{opened=null}
function pageCards(){
 const v=latest
 if(!v)return
 const list=$('collection')
 const found=new Map(v.cards.map(c=>[c.k,c]))
 const keys=Array.from({length:v.total},(_,k)=>k)
 const order=[v.me,...keys.filter(k=>k!==v.me&&found.has(k))]
 if(!onlyKnown)order.push(...keys.filter(k=>!found.has(k)))
 const pages=Math.ceil(order.length/size())
 page=Math.max(0,Math.min(pages-1,page))
 $('prev').disabled=!page;$('next').disabled=page>=pages-1
 $('page').textContent='Pagina '+(page+1)+' din '+pages
 $('page').parentElement.hidden=pages<=1
 list.replaceChildren()
 for(const k of order.slice(page*size(),(page+1)*size())){
  const c=found.get(k)
  const slot=document.createElement(c?'button':'div')
  slot.className='slot'+(c?'':' mystery')
  if(c){
   slot.dataset.k=k
   const art=document.createElement('div')
   art.className='art';art.append(face(c))
   const name=document.createElement('span')
   name.className='caption';name.textContent=c.name
   slot.append(art,name)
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
}
function turn(delta){
 const prev=page
 page+=delta;pageCards()
 if(page!==prev){
  window.charm?.('page')
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
   $('collection').animate?.([{opacity:.45,transform:'perspective(800px) rotateY('+delta*8+'deg)'},{opacity:1,transform:'none'}],{duration:280})
 }
}
$('prev').onclick=()=>turn(-1)
$('next').onclick=()=>turn(1)
small.addEventListener('change',()=>{page=0;pageCards()})
let touch
$('collection').addEventListener('touchstart',e=>{touch=e.touches.length===1?e.touches[0]:null},{passive:true})
$('collection').addEventListener('touchend',e=>{
 if(!touch)return
 const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY
 if(Math.abs(dx)>50&&Math.abs(dx)>2*Math.abs(dy))turn(dx<0?1:-1)
 touch=null
},{passive:true})
let prepared,uploading=false,photoSeq=0
function official(ready){
 if(!$('official')||night.demo)return
 $('official').hidden=false
 $('photoForm').hidden=ready
 $('official').querySelector('summary').textContent=ready?'Fotografia casei · +30 p. ✓':'Fotografia casei · +30 p.'
 if(ready)$('photoState').textContent='Fotografie primită. Casa a câștigat 30 de puncte.'
 else if($('photoState').textContent.startsWith('Fotografie primită'))$('photoState').textContent=''
}
if($('photoInput'))$('photoInput').onchange=async()=>{
 const file=$('photoInput').files[0],seq=++photoSeq
 prepared=null;$('sendPhoto').disabled=true;$('photoPreview').hidden=true
 if(!file)return
 const url=URL.createObjectURL(file)
 try{
  $('photoState').textContent='Pregătim fotografia…'
  const img=new Image();img.src=url;await img.decode()
  if(seq!==photoSeq)return
  const factor=Math.min(1,1920/Math.max(img.naturalWidth,img.naturalHeight)),canvas=document.createElement('canvas')
  canvas.width=Math.round(img.naturalWidth*factor);canvas.height=Math.round(img.naturalHeight*factor)
  canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height)
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.88))
  if(seq!==photoSeq)return
  if(!blob)throw Error()
  prepared=blob
  const preview=$('photoPreview')
  if(preview.src)URL.revokeObjectURL(preview.src)
  preview.src=URL.createObjectURL(blob);preview.hidden=false
  $('photoState').textContent='Verifică fotografia înainte de trimitere.'
  $('sendPhoto').disabled=false
 }catch{$('photoState').textContent='Imaginea nu a putut fi deschisă. Încearcă un JPG.'}
 finally{URL.revokeObjectURL(url)}
}
if($('sendPhoto'))$('sendPhoto').onclick=async()=>{
 if(!prepared||uploading||night.demo)return
 uploading=true;$('sendPhoto').disabled=$('photoInput').disabled=true
 const form=new FormData()
 form.append('op','housePhoto');form.append('token',token);form.append('photo',prepared,'casa.jpg')
 $('photoState').textContent='Se trimite…'
 try{
  const response=await fetch('https://hopwarts-api.vladionut192.workers.dev/cards',{method:'POST',body:form})
  const data=await response.json()
  if(!response.ok)throw Error(data.error)
  prepared=null;official(true);window.charm?.('win')
 }catch(err){$('photoState').textContent=err.message;await run('State')}
 finally{uploading=false;$('photoInput').disabled=false;$('sendPhoto').disabled=!prepared}
}
function render(v){
 if(v.album)official(v.album.official)
 latest=v
 $('count').textContent=v.cards.length+' / '+v.total+' cărți'
 $('bar').max=v.total;$('bar').value=v.cards.length
 if(v.album){
  $('earned').closest('.totals').hidden=false
  $('earned').textContent='+'+v.album.earned
  $('teamScore').textContent=v.album.team+' / '+v.album.cap
  $('team').textContent=night.houses[v.cards.find(c=>c.k===v.me).house]
  if(v.album.team>=v.album.cap)document.querySelector('.intro').textContent='Casa ta a strâns toate punctele. Continuă să descoperi cărți!'
 }
 pageCards()
 if(ticket&&ticket.code===v.ticket?.code&&mode==='offer')return
 ticket=v.ticket
 $('ticket').hidden=!ticket;$('make').hidden=!!ticket
 if(playing&&ticket&&mode==='')show('offer')
 if(ticket){
  until=Date.now()+ticket.until-v.now
  const qr=qrcode(0,'M');qr.addData('HOP-'+ticket.code);qr.make()
  $('qr').innerHTML=qr.createSvgTag(6,24)
  $('digits').textContent=ticket.code;tick()
 }
}
function filter(known){
 page=0;onlyKnown=known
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
 $('actions').hidden=!playing||!!mode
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
   if(!card)return
   page=Math.floor((1+v.cards.filter(c=>c.k!==v.me&&c.k<card.k).length)/size())
   pageCards()
   const award=v.gain?'+1 punct pentru '+night.houses[v.cards.find(c=>c.k===v.me).house]:v.fresh===false?'Carte deja descoperită':v.album?.team>=v.album?.cap?'Carte nouă · plafon atins':'Schimb reușit'
   say(award);openCard(card,award)
   if(v.fresh!==false)window.hopEffect?.('relic')
   if(v.gain)window.charm?.('win')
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
 $('expires').textContent='Codul expiră în '+Math.max(0,left)+' s'
 if(left<=0){$('ticket').hidden=true;run('State')}
}
setInterval(tick,500)
setInterval(()=>{if(mode==='offer'&&ticket&&!document.hidden)run('State')},2000)
$('show').onclick=()=>{if(busy)return;say('');show('offer');if(ticket)run('State');else run('Ticket',{photo:share()})}
$('close').onclick=()=>{if(busy)return;if(ticket)run('Cancel');else show('')}
$('make').onclick=()=>{say('');run('Ticket',{photo:share()})}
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
