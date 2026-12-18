;(()=>{
const scene=document.getElementById('vault')
const tau=Math.PI*2, gold=['#663008','#ffdc78','#a45614','#fff1ac','#ce8329','#572506','#e59e38','#fff6ae','#955011','#663008'],
 steel=['#273040','#94a1aa','#35404f','#dce2dd','#657182','#222833','#656e77','#c5ced0','#424b59','#273040']
let seed=42
function rand(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
function surface(id,size=900){
 const canvas=id?document.getElementById(id):document.createElement('canvas')
 canvas.width=canvas.height=size
 const c=canvas.getContext('2d')
 c.setTransform(size/600,0,0,size/600,size/2,size/2)
 return c
}
function stops(g,colors){colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
function metal(c,colors,angle=0){
 return stops(c.createConicGradient?c.createConicGradient(angle,0,0):c.createLinearGradient(-260,-260,260,260),colors)
}
function radial(c,r,...colors){return stops(c.createRadialGradient(0,0,0,0,0,r),colors)}
function circle(c,r,color,width=0){
 c.beginPath();c.arc(0,0,r,0,tau)
 if(width){c.strokeStyle=color;c.lineWidth=width;c.stroke()}else{c.fillStyle=color;c.fill()}
}
function around(c,n,fn){c.save();for(let i=0;i<n;i++){fn(i);c.rotate(tau/n)}c.restore()}
function band(c,r,w,colors){
 circle(c,r,'#0c0909',w+4)
 circle(c,r,metal(c,colors),w)
 circle(c,r+w/2-1,'#fff5cd99',1.6)
 circle(c,r-w/2+1,'#140d08a8',2)
}
function stud(c,y,r){
 c.save();c.translate(0,-y)
 circle(c,r+2,'#150c08')
 circle(c,r,stops(c.createRadialGradient(-r*.36,-r*.45,0,0,0,r),['#fff9c9','#f3c051','#a25b1d','#48220b']))
 c.restore()
}
function patina(c,r){
 c.save();c.beginPath();c.arc(0,0,r,0,tau);c.clip()
 for(let i=0;i<12000*(r/270)**2;i++){
  c.fillStyle=rand()<.48?'#04030229':'#fff4d21c'
  c.fillRect((rand()*2-1)*r,(rand()*2-1)*r,rand()*3+.4,rand()*1.8+.2)
 }
 for(let i=0;i<620*r/270;i++){
  const a=rand()*tau;c.beginPath();c.arc(0,0,rand()*r,a,a+rand()*.65)
  c.strokeStyle=i%2?'#ffffff10':'#0000001f';c.lineWidth=.6;c.stroke()
 }
 c.restore()
}
function star(c,x,y,r,color){
 c.save();c.translate(x,y);c.beginPath()
 for(let i=0;i<16;i++){c.lineTo(0,-r*(i%2?.18:i%4?.56:1));c.rotate(tau/16)}
 c.closePath();c.fillStyle=color;c.fill();c.restore()
}
const coin=surface(null,112)
circle(coin,291,'#803705');circle(coin,272,metal(coin,gold))
circle(coin,231,'#683002',10);circle(coin,205,'#ffe48a',6)
circle(coin,189,radial(coin,190,'#fff6a4','#fcb72b','#bb5d09'))
around(coin,32,()=>{coin.fillStyle='#ffec8c';coin.fillRect(-6,-267,12,25)})
star(coin,0,0,165,'#a24a00');star(coin,-6,-10,150,'#fff3a7')
function money(c,x,y,r,tilt,spin){
 c.save();c.translate(x,y);c.rotate(tilt)
 const h=Math.abs(Math.cos(spin))*r+.5
 c.fillStyle='#9c500b';c.beginPath();c.ellipse(0,r*.18,r,h,0,0,tau);c.fill()
 c.drawImage(coin.canvas,-r,-h,2*r,2*h);c.restore()
}
const doorBox=document.getElementById('door')
for(let i=0;i<8;i++){
 const bolt=document.createElement('i')
 bolt.className='bolt';bolt.style.setProperty('--angle',i*45+'deg');doorBox.prepend(bolt)
}
for(let z=0;z<13;z++){
 const edge=document.createElement('i')
 edge.className='edge';edge.style.setProperty('--z',z+'px');doorBox.insertBefore(edge,document.getElementById('doorFace'))
}
const base=surface('chamber')
circle(base,285,radial(base,285,'#ffb934','#aa4b08','#391703','#100b0b','#080810'))
base.save();base.beginPath();base.arc(0,0,223,0,tau);base.clip()
for(let i=0;i<48;i++){
 base.rotate(tau/48);base.fillStyle='rgba(255,201,65,'+rand()*.14+')'
 base.beginPath();base.moveTo(0,0);base.lineTo(0,-235);base.lineTo(12,-235);base.fill()
}
for(let i=0;i<22;i++){
 const x=rand()*400-200
 for(let j=0;j<4+rand()*12;j++)money(base,x,164-j*6,24,0,1.27)
}
for(let row=0;row<12;row++)for(let i=0;i<18;i++){
 const x=rand()*440-220
 money(base,x,60+row*14+Math.abs(x)*.2+rand()*22,15+rand()*18,rand()*1.5-.75,rand()*1.48)
}
base.restore()
band(base,249,61,steel);band(base,278,7,gold);band(base,219,10,gold);band(base,246,36,steel)
around(base,32,i=>{if(i%2)stud(base,246,10);else star(base,0,-246,13,'#ffe193')})
patina(base,283)
const door=surface('doorFace')
circle(door,221,metal(door,steel))
band(door,212,15,gold);band(door,183,35,steel)
around(door,96,i=>{
 door.fillStyle=i%4?'#131a24':'#f8cb73'
 door.fillRect(-1.5,-198,3,i%4?7:13)
 if(i%8===0)stud(door,176,6)
 else if(i%4===0)star(door,0,-176,8,'#fadb8b')
})
circle(door,159,radial(door,160,'#364656','#202f41','#0c1421'))
band(door,156,6,gold)
around(door,12,()=>{
 door.strokeStyle='#c9974e';door.lineWidth=1.4
 door.beginPath();door.moveTo(0,-71);door.quadraticCurveTo(-10,-124,-39,-145);door.quadraticCurveTo(0,-135,39,-145);door.quadraticCurveTo(10,-124,0,-71);door.stroke()
 star(door,0,-136,12,'#efc474')
})
patina(door,220)
const wheel=surface('wheel')
around(wheel,6,()=>{
 wheel.fillStyle=stops(wheel.createLinearGradient(-10,0,10,0),['#6c2d06','#ffce60','#fff0ad','#ce7c22','#552503'])
 wheel.fillRect(-10,-106,20,90)
 for(const y of [-88,-83,-57])wheel.fillRect(-14,y,28,5)
})
band(wheel,105,19,gold)
around(wheel,6,()=>stud(wheel,105,7))
circle(wheel,51,metal(wheel,gold));band(wheel,48,7,steel);band(wheel,39,5,gold)
circle(wheel,34,radial(wheel,34,'#c0441c','#7f1310','#280502'))
wheel.fillStyle='#ffdf86';wheel.font='bold 48px Georgia,serif';wheel.textAlign='center';wheel.fillText('G',0,17)
patina(wheel,34)
const fx=surface('goldRain',720)
const coins=Array.from({length:54},()=>({x:rand()*90-45,y:108+rand()*50,vx:rand()*320-160,vy:350+rand()*350,delay:rand()*1.4,r:9+rand()*13,s:rand()*9+4}))
const sparks=Array.from({length:65},()=>({x:rand()*360-180,y:rand()*320-160,r:rand()*9+3}))
function shower(t){
 fx.clearRect(-300,-300,600,600)
 fx.save();fx.beginPath();fx.arc(0,0,213,0,tau);fx.clip()
 for(const p of coins){
  const u=t-p.delay
  if(u<0)continue
  const x=p.x+p.vx*u,y=p.y-p.vy*u+425*u*u
  if(y<240)money(fx,x,y,p.r,Math.sin(p.s*u)*.85,u*p.s)
 }
 for(const p of sparks){
  const r=p.r*Math.max(0,Math.sin(5*t+p.x))*(1-Math.max(0,t-2.5))
  if(r>0)star(fx,p.x,p.y,r,'#fff7b2')
 }
 fx.restore()
 if(t>=3.5)fx.clearRect(-300,-300,600,600)
}
let open=false
window.revealVault=(animate)=>{
 if(open)return
 open=true
 const play=animate&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches
 if(!play){scene.classList.add('instant','open');return}
 document.activeElement?.blur()
 scene.classList.add('open')
 const start=performance.now()+1450
 function frame(now){
  const t=(now-start)/1000
  if(t>0)shower(t)
  if(t<3.5)requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
}
})()

// Two independently moving tongues of fire with a warm halo and rising embers.
;(()=>{
 const fires=Array.from(document.querySelectorAll('.torch'),el=>el.getContext('2d'))
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 function draw(c,t){
  c.clearRect(0,0,180,260)
  const wave=Math.sin(t*7)+.6*Math.sin(t*15)+.25*Math.sin(t*29)
  const halo=c.createRadialGradient(90,166,2,90,166,90)
  halo.addColorStop(0,'#ffb52e');halo.addColorStop(.4,'#ff61005c');halo.addColorStop(1,'#ff410000')
  c.globalAlpha=.74+.13*wave;c.fillStyle=halo;c.fillRect(0,0,180,260)
  c.globalAlpha=1
  for(let i=0;i<5;i++){
   const x=90+Math.sin(i*4)*12,y=204,w=15-i*1.6
   const h=(106-13*i)*(1+.12*Math.sin(t*10+i*2)+.09*wave)
   const tip=x+12*Math.sin(t*5+i)+5*wave
   const color=c.createLinearGradient(x,y,x,y-h)
   color.addColorStop(0,'#fff6b8');color.addColorStop(.42,i<2?'#ff8b0a':'#ffe64c');color.addColorStop(1,'#ff490015')
   c.fillStyle=color;c.beginPath();c.moveTo(x,y)
   c.bezierCurveTo(x-w*2,y-h*.28,x+w*wave,y-h*.45,tip,y-h)
   c.bezierCurveTo(tip+4,y-h*.62,x+w*2,y-h*.24,x,y);c.fill()
  }
  for(let i=0;i<7;i++){
   const u=(t*(.53+i*.06)+i*.37)%1
   c.globalAlpha=Math.sin(Math.PI*u);c.fillStyle='#ffae42'
   c.fillRect(90+Math.sin(i*6.7+u*5)*(10+18*u),166-u*154,2,3)
  }
  c.globalAlpha=1
 }
 let last=-100,frame
 function paint(now){
  if(now-last>32||motion.matches){fires.forEach((c,i)=>draw(c,now/1000+i*13.4));last=now}
  if(!motion.matches)frame=requestAnimationFrame(paint)
 }
 motion.addEventListener('change',()=>{cancelAnimationFrame(frame);paint(performance.now())})
 paint(performance.now())
})()
