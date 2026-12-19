window.mountBarMap=(pane,key)=>{
 pane.innerHTML=`
 <div id="mapViewport" tabindex="0" role="region" aria-label="Harta Ștrengarilor · Hops Gallery">
 <div id="mapSheet">
 <img src="/quiz/bar.svg?v=2" width="2070" height="1940" alt="De la intrare traversezi terasa, cu tribuna în stânga și mesele 1 și 2 în dreapta. În sală, DJ-ul este la stânga. La dreapta sunt Open Bar, Camera Secretelor, Seiful cu beri, Biroul Directorului și toaletele.">
 <img class="tavern" src="/quiz/taverna.webp" alt="">
 <a class="spot dj" href="/muzica/" aria-label="DJ · Propune o piesă"></a>
 <a class="spot bar" href="/meniu/" aria-label="Open Bar · Poțiuni"></a>
 <a class="spot safe" href="/jocuri/gringotts/" aria-label="Seiful cu beri · Gringotts"></a>
 <button class="spot secret" aria-label="Camera Secretelor"></button>
 <button id="oath">Jur solemn că sunt pus pe șotii</button>
 </div></div>
 <dialog id="chamberNote"><form method="dialog"><strong>Camera Secretelor</strong><p role="status"></p><button>Închide</button></form></dialog>
 <div class="lens"><button id="zoomOut" aria-label="Micșorează harta">−</button>
 <button id="fitMap">Harta întreagă</button>
 <button id="zoomIn" aria-label="Mărește harta">+</button></div>`
 const view=pane.querySelector('#mapViewport'),sheet=pane.querySelector('#mapSheet')
 const out=pane.querySelector('#zoomOut'),zoom=pane.querySelector('#zoomIn')
 const oath=pane.querySelector('#oath'),seal=key+'oath'
 function reveal(){
  sheet.classList.remove('sealed');oath.hidden=true;view.inert=false
  pane.querySelector('.lens').hidden=false
 }
 if(localStorage[seal])reveal()
 else{
  sheet.classList.add('sealed');pane.querySelector('.lens').hidden=true
  oath.onclick=()=>{localStorage[seal]='yes';reveal();window.charm?.('page')}
 }
 const dialog=pane.querySelector('dialog'),message=dialog.querySelector('p')
 pane.querySelector('.secret').onclick=async()=>{
  message.textContent='Se deschide…';dialog.showModal()
  try{
   const {digit}=await api('mapSecret')
   message.textContent='Sub piatră, o singură cifră…'
   const rune=document.createElement('b');rune.textContent=digit;message.append(rune)
   window.charm?.('win')
  }catch{message.textContent='Încearcă din nou când jocurile sunt active și ai conexiune.'}
 }
 // Follow a different aisle each time the map is visited.
 const trails=[[16,35,0],[32,35,0],[44,28,-90],[23,68,-85],[50,14,55]]
 function wander(){
  if(pane.hidden||document.hidden||sheet.classList.contains('sealed')||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return
  const [x,y,angle]=trails[Math.floor(Math.random()*trails.length)]
  const path=document.createElement('div')
  path.className='footpath'
  path.style.cssText='left:'+x+'%;top:'+y+'%;transform:rotate('+angle+'deg)'
  for(let i=0;i<6;i++){
   const step=document.createElement('i')
   step.style.animationDelay=i*.35+'s'
   path.append(step)
  }
  sheet.append(path);setTimeout(()=>path.remove(),5500)
 }
 const walking=setInterval(()=>{if(!sheet.isConnected)clearInterval(walking);else wander()},6500)
 let level=1
 function set(next,x=view.clientWidth/2,y=view.clientHeight/2){
  const ratio=next/level,left=(view.scrollLeft+x)*ratio,top=(view.scrollTop+y)*ratio
  level=next
  sheet.style.width=level*100+'%'
  sheet.style.cursor=level===1?'zoom-in':'auto'
  view.scrollLeft=level===1?0:left-x
  view.scrollTop=level===1?0:top-y
  out.disabled=level===1;zoom.disabled=level===4
 }
 out.onclick=()=>set(level-1)
 zoom.onclick=()=>set(level+1)
 pane.querySelector('#fitMap').onclick=()=>set(1)
 sheet.onclick=e=>{
  if(level!==1||e.target.closest('button,a'))return
  const box=view.getBoundingClientRect()
  set(3,e.clientX-box.left,e.clientY-box.top)
 }
 set(1)
}
