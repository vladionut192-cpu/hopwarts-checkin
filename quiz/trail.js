window.mountBarMap=pane=>{
 pane.innerHTML=`
 <div id="mapViewport" tabindex="0" role="region" aria-label="Harta Ștrengarilor · Hops Gallery">
 <div id="mapSheet">
 <img src="/quiz/bar.svg" width="2070" height="1940" alt="De la intrare traversezi terasa, cu tribuna în stânga și mesele 1–3 în dreapta. În sală, DJ-ul este la stânga. La dreapta sunt Open Bar, Camera Secretelor, Seiful cu beri, Biroul Directorului și toaletele.">
 <img class="tavern" src="/quiz/taverna.webp" alt="">
 </div></div>
 <div class="lens"><button id="zoomOut" aria-label="Micșorează harta">−</button>
 <button id="fitMap">Harta întreagă</button>
 <button id="zoomIn" aria-label="Mărește harta">+</button></div>`
 const view=pane.querySelector('#mapViewport'),sheet=pane.querySelector('#mapSheet')
 const out=pane.querySelector('#zoomOut'),zoom=pane.querySelector('#zoomIn')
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
  if(level!==1)return
  const box=view.getBoundingClientRect()
  set(3,e.clientX-box.left,e.clientY-box.top)
 }
 set(1)
}
