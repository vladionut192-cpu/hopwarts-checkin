window.drawTrail=(v,route)=>{
 const order=[0,1,...night.games,10,11]
 const coords=[[46,53],[134,42],[230,63],[308,130],[225,164],[130,145],[66,201],[150,239],[238,218],[230,294],[304,363],[211,406],[125,379]]
 const path=coords.map(([x,y],i)=>i?'L'+x+' '+y:'M'+x+' '+y).join(' ')
 const unlocked=order.filter(i=>night.available(v,i)||v.opened.includes(i)||v.done.includes(i)||i===v.current)
 const here=v.current||v.opened.at(-1)||0
 const root=document.getElementById('route')
 const recent=v.opened.filter(i=>order.includes(i))
 const walk=recent.map(i=>coords[order.indexOf(i)])
 let prints=''
 for(let i=1;i<walk.length;i++){
  const [a,b]=walk[i-1],[x,y]=walk[i],dx=x-a,dy=y-b
  const length=Math.hypot(dx,dy),angle=Math.atan2(dy,dx)*180/Math.PI+90
  for(let k=29,j=0;k<length-21;k+=10,j++){
   const off=j%2?3:-3,u=(a+(dx*k-dy*off)/length).toFixed(1),w=(b+(dy*k+dx*off)/length).toFixed(1)
   prints+='<g transform="translate('+u+' '+w+') rotate('+angle+')"><path '+(i===walk.length-1?'class="track" style="--step:'+j+'"':'')+' d="M-2 0Q-4-7 0-6Q4-6 2 0ZM-1.6 1H1.6V4H-1.6Z"/></g>'
  }
 }
 root.innerHTML='<div class="parchment"><div class="atlas"><svg viewBox="0 0 360 460" aria-hidden="true"><path d="'+path+'" stroke="#8d6948" stroke-dasharray="2 5" fill="none"/><g fill="#4a2614">'+prints+'</g></svg>'+
 order.map((i,n)=>{
  const [x,y]=coords[n],open=unlocked.includes(i),title=open?route[i][0]:'Moment sigilat'
  const state=v.done.includes(i)?'finalizat':here===i?'aici':open?'deschis':'sigilat'
  return '<button type="button" class="stop '+(open?'open ':'')+(here===i?'current':'')+'" style="left:'+x/3.6+'%;top:'+y/4.6+'%" aria-label="'+(n+1)+'. '+title+', '+state+'" data-stop="'+i+'" '+(open?'':'disabled')+'><span>'+String(n+1).padStart(2,'0')+'</span></button>'
 }).join('')+'</div><div class="legend">✦ Aici ești · Atinge un sigiliu deschis</div></div><div class="chapter" aria-live="polite"></div>'
 function select(i){
  const [name,desc,dest]=route[i],live=night.available(v,i)||i===v.current&&i!==0
  const href=dest==='/clasament/'?dest+'#proba-'+i:dest
  for(const btn of root.querySelectorAll('.stop'))btn.setAttribute('aria-pressed',String(Number(btn.dataset.stop)===i))
  const status=v.done.includes(i)?'Încheiat':live&&i!==v.current?'Joacă liber':live?'Acum în sală':i===here?'Ești aici':'Descoperit'
  const cta=i===11&&!night.demo&&!document.getElementById('capsuleLink').hidden?'<a class="entry" href="/capsula/">Scrie-ți pentru 2027</a>':live&&href?'<a class="entry" href="'+href+'">'+(dest==='/clasament/'?'Vezi regulile':'Deschide proba')+'</a>':live&&i===4?'<button class="entry" onclick="window.scrollTo(0,0)">Înapoi la quiz</button>':''
  root.querySelector('.chapter').innerHTML='<small>'+status+' · '+(order.indexOf(i)+1)+' / '+order.length+'</small><h3>'+name+'</h3><p>'+(v.done.includes(i)?'Proba s-a încheiat. Punctajul este în Cupa Caselor.':i===1&&!live?'Pălăria ți-a ales casa. O găsești în pașaport.':desc)+'</p>'+cta
 }
 root.querySelector('.atlas').onclick=e=>{
  const button=e.target.closest('button')
  if(button&&!button.disabled)select(Number(button.dataset.stop))
 }
 select(here)
}
