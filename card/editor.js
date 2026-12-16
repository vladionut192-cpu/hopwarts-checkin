window.portraitEditor=(()=>{
 const root=document.querySelector('#portrait'),demo=!!document.querySelector('#team')
 root.innerHTML=`
 <style>
 #portrait[hidden],#portrait [hidden]{display:none!important}
 #portrait{margin:12px auto;max-width:510px}
 #portrait canvas{display:block;width:min(100%,45svh,420px);height:auto;margin:10px auto;touch-action:none;cursor:grab}
 #portrait p{margin:8px auto;font:17px/1.3 Georgia,serif;color:#f1ddbd}
 #portrait button{display:inline-block;width:auto;margin:4px;padding:11px 14px;font:600 16px Georgia,serif;cursor:pointer;border-radius:6px}
 #portrait .gold{color:#2e1909;background:#f6cb83}
 #portrait input[type=range]{width:60%;padding:0;vertical-align:middle;accent-color:#e4b772}
 #portrait button:disabled{opacity:.55}
 </style>
 <small id="cardHouse"></small>
 <canvas width="1254" height="1254" aria-label="Previzualizarea cardului"></canvas>
 <p role="status" id="cardStatus"></p>
 <div id="tools">
 <div id="adjust" hidden><label>Mărire <input type="range" min="1" max="3" step=".01" value="1"></label>
 <p>Trage fotografia pentru a o încadra.</p></div>
 <input id="camera" type="file" accept="image/*" capture="user" hidden>
 <input id="gallery" type="file" accept="image/*" hidden>
 <button class="gold" id="take">Fă un selfie</button><button id="choose">Alege o poză</button>
 <p>Selfie-ul rămâne pe dispozitiv în această filă. Descarcă portretul înainte să închizi pagina.</p>
 <button id="erase" hidden>Șterge poza</button>
 </div>
 <button id="download" class="gold" hidden>Descarcă PNG</button>
 <button id="finish" hidden></button><button id="edit" hidden>Editează cardul</button>`
 const el=s=>root.querySelector(s),c=el('canvas'),ctx=c.getContext('2d'),zoom=el('[type=range]'),status=el('#cardStatus')
 const houses=['Gryffindraft','SlytherIPA','Ravenclager','Hufflepint']
 let label,house,number,frame,mask,photo,x=0,y=0,drag,revision=0,photoRev=0,profile,editing=true
 function image(url){
  return new Promise((ok,fail)=>{const a=new Image();a.onload=()=>ok(a);a.onerror=fail;a.src=url})
 }
 function buttons(){
  el('#download').hidden=!photo||!frame
  el('#finish').hidden=demo||!editing
  el('#edit').hidden=demo||editing
  el('#tools').hidden=!editing
  el('#adjust').hidden=el('#erase').hidden=!photo
  el('#finish').textContent=photo?'Gata · înapoi la quiz':'Continuă fără fotografie'
  c.style.touchAction=photo&&editing?'none':'auto'
  c.style.width=editing?'':'min(220px,70%)'
  c.hidden=!editing&&!photo
  el('#cardHouse').hidden=c.hidden
 }
 function paint(){
  window.resetCardConsent?.()
  buttons()
  ctx.clearRect(0,0,1254,1254)
  if(!frame)return
  ctx.drawImage(frame,0,0,1254,1254)
  if(mask){
   ctx.globalCompositeOperation='destination-in'
   ctx.drawImage(mask,0,0,1254,1254)
   ctx.globalCompositeOperation='source-over'
  }
  ctx.save()
  ctx.globalCompositeOperation='destination-over'
  ctx.beginPath();ctx.moveTo(256,400);ctx.lineTo(626,210);ctx.lineTo(996,400);ctx.lineTo(996,1037);ctx.lineTo(256,1037);ctx.closePath();ctx.clip()
  if(photo){
   const ratio=Math.max(740/photo.width,827/photo.height)*Number(zoom.value)
   const w=photo.width*ratio,h=photo.height*ratio
   x=Math.min((w-740)/2,Math.max((740-w)/2,x))
   y=Math.min((h-827)/2,Math.max((827-h)/2,y))
   ctx.drawImage(photo,626+x-w/2,623.5+y-h/2,w,h)
  }
  ctx.fillStyle='#241910';ctx.fillRect(256,210,740,827)
  ctx.restore()
  ctx.fillStyle='#2e190e';ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.font='bold 47px Georgia,serif'
  ctx.fillText(label.toLocaleUpperCase('ro'),623,1099,574)
  if(!photo){
   ctx.fillStyle='#edc687';ctx.font='italic 49px Georgia'
   ctx.fillText('Portretul tău',625,630)
  }
 }

 function remember(){
  if(demo||!profile||!photo)return
  try{
   const a=document.createElement('canvas'),k=Math.min(1,1450/Math.max(photo.width,photo.height))
   a.width=Math.max(1,Math.round(photo.width*k));a.height=Math.max(1,Math.round(photo.height*k))
   a.getContext('2d').drawImage(photo,0,0,a.width,a.height)
   sessionStorage.hopSelfie=JSON.stringify({profile,src:a.toDataURL('image/jpeg',.9),x,y,z:zoom.value})
  }catch{status.textContent='Păstrează pagina deschisă pentru a păstra fotografia.'}
 }
 function clear(){
  photoRev++;photo=null;drag=null;zoom.value=1;x=y=0;paint()
 }
 async function show(name,team,no='',key=''){
  if(!houses.includes(team))return
  if(profile!==key){
   profile=key;editing=demo||localStorage.cardSeen!==key;clear()
   if(!demo&&sessionStorage.hopSelfie){
    const memo=JSON.parse(sessionStorage.hopSelfie),seq=photoRev
    if(memo.profile===key)image(memo.src).then(img=>{
     if(seq!==photoRev)return
     photo=img;x=memo.x;y=memo.y;zoom.value=memo.z;paint()
    }).catch(()=>sessionStorage.removeItem('hopSelfie'))
   }
  }
  root.hidden=false
  label=name;number=no
  el('#cardHouse').textContent=team+(no?' · Nr. '+no+'/070':'')+' · Hopwarts 2027'
  if(house===team&&frame){if(demo||c.hidden)paint();return}
  if(house===team&&status.textContent==='Se încarcă rama…')return
  house=team;frame=mask=null;paint()
  const current=++revision
  status.textContent='Se încarcă rama…'
  try{
   const [f,m]=await Promise.all([image('/card/'+team+'.png'),team==='Hufflepint'?image('/card/Gryffindraft.png'):null])
   if(current!==revision)return
   frame=f;mask=m;status.textContent='';paint()
  }catch{if(current===revision){house=null;status.textContent='Rama nu s-a încărcat. Reîncarcă pagina.'}}
 }
 el('#choose').onclick=()=>el('#gallery').click()
 el('#take').onclick=()=>el('#camera').click()
 for(const input of root.querySelectorAll('[type=file]'))input.onchange=async()=>{
  const file=input.files[0];if(!file)return
  input.value=''
  const url=URL.createObjectURL(file),rev=++photoRev
  try{
   const img=await image(url)
   if(rev!==photoRev)return
   const scale=Math.min(1,2400/Math.max(img.naturalWidth,img.naturalHeight))
   photo=document.createElement('canvas')
   photo.width=Math.max(1,Math.round(img.naturalWidth*scale));photo.height=Math.max(1,Math.round(img.naturalHeight*scale))
   photo.getContext('2d').drawImage(img,0,0,photo.width,photo.height)
   zoom.value=1;x=y=0;editing=true;if(frame)status.textContent='';paint();remember()
  }catch{status.textContent='Încearcă o altă fotografie JPG sau PNG.'}
  finally{URL.revokeObjectURL(url)}
 }
 zoom.oninput=paint;zoom.onchange=remember
 c.onpointerdown=e=>{
  if(!photo||!editing)return
  c.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,x,y,e.pointerId]
 }
 c.onpointermove=e=>{
  if(!drag||drag[4]!==e.pointerId)return
  const k=1254/c.getBoundingClientRect().width
  x=drag[2]+(e.clientX-drag[0])*k;y=drag[3]+(e.clientY-drag[1])*k;paint()
 }
 c.onlostpointercapture=()=>{drag=null;remember()}
 el('#erase').onclick=()=>{if(!demo)sessionStorage.removeItem('hopSelfie');clear()}
 el('#finish').onclick=()=>{localStorage.cardSeen=profile;editing=false;paint();window.scrollTo(0,0)}
 el('#edit').onclick=()=>{editing=true;paint()}
 el('#download').onclick=()=>{
  const out=document.createElement('canvas');out.width=1254;out.height=1394
  const g=out.getContext('2d')
  g.drawImage(c,0,0)
  g.fillStyle='#21150e';g.beginPath();g.roundRect(222,1256,810,120,18);g.fill()
  g.textAlign='center';g.fillStyle='#f3cb86';g.font='bold 42px Georgia';g.fillText(house,627,1304)
  g.font='28px Georgia';g.fillText('HOPWARTS  ✦  CLASS OF 2027'+(number?'  •  '+number+'/070':''),627,1350)
  const a=document.createElement('a');a.download='Hopwarts-'+house+'-'+(number||'portret')+'.png';a.href=out.toDataURL();a.click()
 }
 return {show,hide(){root.hidden=true},reset(){root.hidden=true;profile=undefined;clear()}}
})()
