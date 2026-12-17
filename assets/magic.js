window.magic=(()=>{
 const palette=['#ff5551','#53ecc2','#69baff','#ffd344']
 const still=()=>document.hidden||matchMedia('(prefers-reduced-motion: reduce)').matches
 function burst(target,house){
  if(!target||still()||!target.animate)return
  const box=target.getBoundingClientRect()
  if(!box.width||box.bottom<0||box.top>innerHeight)return
  const layer=document.createElement('div')
  layer.className='magic-burst'
  layer.setAttribute('aria-hidden','true')
  layer.style.left=box.left+box.width/2+'px'
  layer.style.top=box.top+box.height/2+'px'
  document.body.append(layer)
  for(let n=0;n<26;n++){
   const dot=document.createElement('i'),a=n*2.4,r=32+Math.random()*Math.min(innerWidth*.36,235)
   const x=r*Math.cos(a),y=r*Math.sin(a)
   dot.style.background=n%3?palette[house]:'#ffdf9a'
   layer.append(dot)
   dot.animate([{transform:'scale(0)',opacity:0},{offset:.24,opacity:1,transform:'translate('+x*.5+'px,'+y*.5+'px) scale(1.2)'},{transform:'translate('+x+'px,'+(y+r*.4)+'px) rotate(150deg) scale(.15)',opacity:0}],{duration:900+Math.random()*500,delay:n*12,easing:'ease-out',fill:'both'})
  }
  setTimeout(()=>layer.remove(),1800)
 }
 function candles(){
  const sky=document.createElement('div')
  sky.className='vigil'
  sky.setAttribute('aria-hidden','true')
  for(const [x,y,size,delay] of [[6,17,.8,2],[13,9,.54,4],[91,14,.91,1],[84,6,.47,3],[4,56,.52,1],[95,65,.66,5]]){
   const candle=document.createElement('i')
   candle.style.cssText='left:'+x+'%;top:'+y+'%;--size:'+size+';--delay:-'+delay+'s'
   sky.append(candle)
  }
  document.body.prepend(sky)
 }
 document.addEventListener('DOMContentLoaded',candles,{once:true})
 return {burst,palette}
})()
