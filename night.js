window.night=(()=>{
 const params=new URLSearchParams(location.hash.slice(1))
 if(params.has('gazda')||params.has('sala'))sessionStorage.removeItem('testNight')
 if(params.has('repetitie')){
  sessionStorage.testNight=params.get('repetitie')
  sessionStorage.removeItem('hostKey')
  sessionStorage.removeItem('testPlayer')
 }
 const demo=sessionStorage.testNight||''
 const player=()=>demo?sessionStorage.testPlayer:localStorage.playerKey
 const names=['Porțile Hopwarts','Repartizarea pe case','Free Dobby','Pin the Nose','Quizul Caselor','Poțiunea Polisucc','Wingardium Leviosa','Rufe fermecate','Gringotts','Boggart','Miezul nopții','Capsula timpului','Atelierul de vrăji']
 const games=[2,3,4,5,6,12,7,8,9]
 const houses=['Gryffindraft','SlytherIPA','Ravenclager','Hufflepint']
 const routes={4:'/quiz/',8:'/gringotts/',9:'/boggart/',12:'/vraji/'}
 const phases={closed:'Porți închise',arrival:'Primirea invitaților',hat:'Ceremonia Pălăriei',games:'Competiția',pause:'Pauză',final:'Decernarea premiilor'}
 const url='https://hopwarts-quiz-2027.vladionutz.chatgpt.site/play'
 async function ask(op,data={}){
  const res=await fetch(url,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify({op,demo,...data}),signal:AbortSignal.timeout(10000)})
  const v=await res.json()
  if(v.error)throw Error(v.error)
  return v
 }
 if(demo)document.documentElement.classList.add('rehearsal')
 const available=(e,i)=>e.phase==='games'&&games.includes(i)&&!e.done.includes(i)&&(i!==4||e.current===4)
 function status(e,i){return e.done.includes(i)?'Finalizată':e.current===i?'În desfășurare':available(e,i)?'Joacă liber':e.phase==='final'?'Închisă':e.phase==='pause'?'Pauză':'Urmează'}
 const label=e=>games.includes(e.current)?names[e.current]:phases[e.phase]
 let event,delta=0,scene='',overlay
 function update(e,now,scores){
  window.dispatchEvent(new CustomEvent('hopnight',{detail:e}))
  event={...e,scores};delta=now-Date.now();show()
 }
 function show(){
  if(!event)return
  const t=Date.now()+delta,e=event
  let content='',key=''
  if(e.phase==='final'&&e.scores){
   const elapsed=t-e.finalAt
   const sorted=[0,1,2,3].sort((a,b)=>e.scores[a]-e.scores[b])
   const tiers=[...new Set(sorted.map(i=>e.scores[i]))]
   const step=Math.min(tiers.length-1,Math.floor(elapsed/3200))
   if(elapsed<26000){
    key='awards'+step
    const points=tiers[step],leaders=sorted.filter(i=>e.scores[i]===points)
    const rank=1+e.scores.filter(n=>n>points).length
    content=step<0?'<h1>Decernarea premiilor</h1>':'<small>'+(rank===1?'✦ Cupa Caselor ✦':'Locul '+rank)+'</small><div class="winners">'+leaders.map(i=>'<div class="flag" style="--pos:'+i*100/3+'%"></div>').join('')+'</div><h1>'+leaders.map(i=>houses[i]).join(' · ')+'</h1><p>'+points+' puncte</p>'
   }
  }else if(e.midnight&&t<e.midnight+14000){
   const n=Math.ceil((e.midnight-t)/1000)
   key='midnight'+Math.max(0,n)
   content=n>0?'<small>Revelion la Hopwarts</small><h1>'+n+'</h1>':'<h1>La mulți ani, Hopwarts!</h1><p>✦ 2027 ✦</p>'
  }
  if(key===scene)return
  scene=key
  if(!overlay){overlay=document.createElement('section');overlay.id='celebrate';document.body.append(overlay)}
  overlay.hidden=!key
  overlay.innerHTML=content
  if(key&&(!key.startsWith('midnight')||key==='midnight0')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   for(let j=0;j<68;j++){
    const dot=document.createElement('i'),a=j*2.4,r=12+Math.random()*54
    dot.style.cssText='--x:'+Math.cos(a)*r+'vmin;--y:'+Math.sin(a)*r+'vmin;animation-delay:'+Math.random()*1.7+'s;background:'+['#ffdb84','#a7dede','#ec7356'][j%3]
    overlay.append(dot)
   }
  }
 }
 setInterval(show,200)
 return {ask,update,phases,names,games,houses,routes,available,status,label,demo,player}
})()
