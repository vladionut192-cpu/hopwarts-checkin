window.portraitEditor=(()=>{
 const root=document.querySelector('#portrait'),demo=!!document.querySelector('#team')
 const icon=path=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>'
 root.innerHTML=`
 <small id="cardHouse"></small>
 <canvas width="1254" height="1254" aria-label="Previzualizarea portretului"></canvas>
 <p role="status" id="cardStatus"></p>
 <div id="tools">
  <input id="camera" type="file" accept="image/*" capture="user" hidden>
  <input id="gallery" type="file" accept="image/*" hidden>
  <div id="sources">
   <div class="photoPair">
    <button type="button" id="take">${icon('M3 7h4l2-3h6l2 3h4v13H3z M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0')}Selfie</button>
    <button type="button" id="choose">${icon('M3 4h18v16H3z M3 17l5-5 4 4 4-5 5 6 M10 9a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0')}Galerie</button>
   </div>
   <p id="privacy">Fotografia este opțională. Doar tu o vezi până alegi să o trimiți.</p>
   <button type="button" id="cancelPhoto" class="photoText" hidden>Înapoi la încadrare</button>
  </div>
  <div id="adjust" hidden>
   <p>Trage poza ca să o potrivești în ramă.</p>
   <label>Mărire <input type="range" min="1" max="3" step=".01" value="1"></label>
   <button type="button" id="finish" class="photoMain">${icon('M4 12l5 5L20 6')}Confirmă portretul</button>
   <div class="photoPair">
    <button type="button" id="replacePhoto" class="photoText">Schimbă poza</button>
    <button type="button" id="erase" class="photoText">Șterge poza</button>
   </div>
  </div>
 </div>
 <div id="result" hidden>
  <button type="button" id="download" class="photoMain" hidden>${icon('M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5')}Descarcă portretul</button>
  <p>Descarcă fișierul PNG înainte să închizi fila.</p>
  <button type="button" id="edit" class="photoText">Editează portretul</button>
 </div>`
 const el=s=>root.querySelector(s),c=el('canvas'),ctx=c.getContext('2d'),zoom=el('[type=range]'),status=el('#cardStatus')
 const houses=['Gryffindraft','SlytherIPA','Ravenclager','Hufflepint']
 let label,house,number,frame,mask,photo,x=0,y=0,drag,revision=0,photoRev=0,profile,editing=true,replacing=false
 function image(url){
  return new Promise((ok,fail)=>{const a=new Image();a.onload=()=>ok(a);a.onerror=fail;a.src=url})
 }
 function buttons(){
  const ready=!!(photo&&frame)
  const adjust=editing&&!!photo&&!replacing
  el('#tools').hidden=!editing
  el('#sources').hidden=adjust
  el('#adjust').hidden=!adjust
  el('#finish').disabled=!ready
  el('#cancelPhoto').hidden=!replacing
  el('#privacy').hidden=replacing
  el('#result').hidden=el('#download').hidden=editing||!ready
  c.style.touchAction=adjust?'none':'auto'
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
   sessionStorage.hopSelfie=JSON.stringify({profile,src:a.toDataURL('image/jpeg',.9),x,y,z:zoom.value,confirmed:!editing})
  }catch{status.textContent='Păstrează pagina deschisă pentru a păstra fotografia.'}
 }
 function clear(){
  photoRev++;photo=null;drag=null;editing=true;replacing=false;zoom.value=1;x=y=0;paint()
 }
 async function show(name,team,no='',key=''){
  if(!houses.includes(team))return
  if(profile!==key){
   profile=key;clear()
   if(!demo&&sessionStorage.hopSelfie){
    const memo=JSON.parse(sessionStorage.hopSelfie),seq=photoRev
    if(memo.profile===key)image(memo.src).then(img=>{
     if(seq!==photoRev)return
     photo=img;editing=memo.confirmed!==true;x=memo.x;y=memo.y;zoom.value=memo.z;paint()
    }).catch(()=>sessionStorage.removeItem('hopSelfie'))
   }
  }
  root.hidden=false
  label=name;number=no
  el('#cardHouse').textContent=team+(no?' · Nr. '+no+'/070':'')+' · Hopwarts 2027'
  if(house===team&&frame){if(demo)paint();return}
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
   zoom.value=1;x=y=0;editing=true;replacing=false;if(frame)status.textContent='';paint();remember()
  }catch{status.textContent='Încearcă o altă fotografie JPG sau PNG.'}
  finally{URL.revokeObjectURL(url)}
 }
 zoom.oninput=paint;zoom.onchange=remember
 c.onpointerdown=e=>{
  if(!photo||!editing||replacing)return
  c.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,x,y,e.pointerId]
 }
 c.onpointermove=e=>{
  if(!drag||drag[4]!==e.pointerId)return
  const k=1254/c.getBoundingClientRect().width
  x=drag[2]+(e.clientX-drag[0])*k;y=drag[3]+(e.clientY-drag[1])*k;paint()
 }
 c.onlostpointercapture=()=>{drag=null;remember()}
 el('#replacePhoto').onclick=()=>{replacing=true;buttons()}
 el('#cancelPhoto').onclick=()=>{replacing=false;buttons()}
 el('#erase').onclick=()=>{
  if(!confirm('Ștergi poza de pe acest dispozitiv?'))return
  if(!demo)sessionStorage.removeItem('hopSelfie')
  localStorage.removeItem('hopCardMini');sessionStorage.removeItem('hopCardMini')
  status.textContent=''
  clear()
 }
 el('#finish').onclick=()=>{
  if(!editing||!photo||!frame||replacing||root.hidden)return
  editing=false;paint();remember()
  // O copie mică a cardului, ca albumul să îl arate exact cum l-ai făcut.
  try{
   const m=document.createElement('canvas');m.width=m.height=560
   m.getContext('2d').drawImage(c,0,0,560,560)
   ;(demo||window.night?.demo?sessionStorage:localStorage).hopCardMini=JSON.stringify({label,src:m.toDataURL('image/webp',.85)})
  }catch{}
  window.sendConfirmedPortrait?.()
  el('#download').focus({preventScroll:true})
 }
 el('#edit').onclick=()=>{editing=true;paint();remember()}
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
