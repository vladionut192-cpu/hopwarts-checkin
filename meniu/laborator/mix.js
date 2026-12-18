;(()=>{
const $=id=>document.getElementById(id)
const ingredients=[['Hibiscus',343],['Lime',93],['Ienupăr',237],['Mentă',161],['Portocală',26],['Miere',42],['Coriandru',61],['Piper roz',325],['Cardamom',121],['Gin',200],['Rom',31],['Vodcă',260],
 ['Chili',3],['Lavandă',267],['Scorțișoară',23],['Rodie',351],['Anason',35],['Mure',285],['Fagure de aur',43],['Cristal',190]]
const secrets=[
 ['Sărutul dragonului',[0,5,7],'Floare roșie, dulceață din stup și boabe roz.'],
 ['Roua pădurii',[1,2,3],'Citrice verzi, boabe albastre și frunze răcoritoare.'],
 ['Soarele piratului',[4,5,10],'Un citric portocaliu, aurul albinelor și licoarea piraților.'],
 ['Steaua polară',[3,8,11],'Frunze reci, păstăi parfumate și sticla cu fulg.'],
 ['Visul botanistului',[2,6,9],'Boabe de conifer, semințe de coriandru și sticla verde.'],
 ['Luna rubinie',[0,1,8],'O floare roșie, un citric verde și păstăi aromate.'],
 ['Focul solstițiului',[12,14,16],'Un ardei iute, suluri de scoarță și stele parfumate.'],
 ['Bruma violetă',[13,15,17],'Flori mov, un fruct cu rubine și boabe negre de pe rug.'],
 ['Elixirul de la miezul nopții',[18,19,4],'Aur din stupul fermecat, un cristal de gheață și un citric portocaliu.']
]
const chosen=new Set(),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const read=key=>{try{return localStorage.getItem('lab-'+key)}catch{}}
const write=(key,val)=>{try{localStorage.setItem('lab-'+key,val)}catch{}}
const found=new Set(secrets.filter((_,i)=>read('recipe-'+i)))
let sound=read('sound')!=='off',audio
function note(f,delay=0,duration=.22,end=f){
 if(!sound)return
 try{
  audio??=new (window.AudioContext||window.webkitAudioContext)()
  if(audio.state==='suspended')audio.resume().catch(()=>{})
  const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+delay
  o.frequency.setValueAtTime(f,t)
  o.frequency.exponentialRampToValueAtTime(end,t+duration)
  g.gain.setValueAtTime(.0001,t)
  g.gain.exponentialRampToValueAtTime(.09,t+.012)
  g.gain.exponentialRampToValueAtTime(.0001,t+duration)
  o.connect(g).connect(audio.destination)
  o.start(t);o.stop(t+duration)
 }catch{}
}
function speaker(){
 $('sound').setAttribute('aria-pressed',String(sound))
 $('waves').setAttribute('d',sound?'M15 8q4 4 0 8m3-11q7 7 0 14':'M16 9l6 6m0-6-6 6')
}
speaker()
$('sound').onclick=()=>{sound=!sound;write('sound',sound?'on':'off');speaker();note(660)}
const names=ids=>ids.map(i=>ingredients[i][0]).join(' · ')
// The original sprite set reserved files 12–15 for the laboratory props.
const basic=12,final=secrets.at(-1)
const unlocked=i=>i<basic||found.has(secrets[i-basic])
const prize=recipe=>basic+secrets.indexOf(recipe)
const missing=recipe=>recipe[1].filter(i=>!unlocked(i))
const icon=i=>art(i<basic?i:i+4)
const art=i=>{const img=new Image();img.alt='';img.src='art/'+i+'.webp';return img}
let rare=false,newIngredient=null
function shelf(value){
 rare=value
 $('base').setAttribute('aria-pressed',String(!rare))
 $('rare').setAttribute('aria-pressed',String(rare))
 for(const [i,b] of [...$('ingredients').children].entries())b.hidden=(i>=basic)!==rare
}
$('base').onclick=()=>{shelf(false);note(390)}
$('rare').onclick=()=>{shelf(true);note(520)}
function hint(recipe){
 const locked=missing(recipe)
 return locked.length?'Mai întâi deblochează: '+names(locked)+'.':recipe[2]
}
function track(recipe){
 $('clue').replaceChildren()
 $('clue').hidden=!recipe
 if(!recipe)return
 const title=document.createElement('strong'),dismiss=document.createElement('button')
 title.textContent=recipe[0]
 dismiss.textContent='×'
 dismiss.setAttribute('aria-label','Ascunde indiciul')
 dismiss.onclick=()=>track(null)
 $('clue').append(dismiss,title,hint(recipe))
}
const flask=art(14),paper=new Image()
paper.src='/assets/pergament.webp'
$('book').onclick=()=>{
 note(410);note(615,.1)
 $('list').replaceChildren()
 for(const recipe of secrets){
  const [name,ids]=recipe,entry=document.createElement('article'),title=document.createElement('strong')
  title.textContent=(found.has(recipe)?'✦ ':'◇ ')+name
  entry.append(title,found.has(recipe)?names(ids):hint(recipe))
  const badge=document.createElement('div')
  badge.className='prize'
  if(recipe===final)badge.textContent='✦ Maestru al poțiunilor'
  else badge.append(icon(prize(recipe)),ingredients[prize(recipe)][0])
  entry.append(badge)
  if(!found.has(recipe)&&!missing(recipe).length&&!$('pick').hidden){
   const pin=document.createElement('button')
   pin.textContent='Păstrează indiciul'
   pin.onclick=()=>{track(recipe);shelf(ids.every(i=>i>=basic));$('pages').close()}
   entry.append(pin)
  }
  $('list').append(entry)
 }
 $('pages').showModal()
 $('pages').scrollTop=0
}
$('close').onclick=()=>$('pages').close()
function update(){
 const ids=[...chosen]
 const hue=ids.reduce((v,i)=>v+ingredients[i][1],0)%360
 $('pot').style.setProperty('--liquid',ids.length?'hsl('+hue+',75%,47%)':'#397777')
 $('slots').replaceChildren()
 for(let n=0;n<3;n++){
  const slot=document.createElement('span')
  slot.append(n<ids.length?icon(ids[n]):'✧')
  $('slots').append(slot)
 }
 $('total').textContent=ingredients.slice(basic).filter((_,n)=>unlocked(n+basic)).length+' / '+(ingredients.length-basic)
 $('count').textContent=found.size+' / '+secrets.length
 $('msg').textContent=['Alege 3 ingrediente','Mai alege 2 ingrediente','Încă un ingredient','Cazanul e pregătit!'][ids.length]
 $('start').disabled=ids.length!==3
 for(const [i,b] of [...$('ingredients').children].entries()){
  b.classList.toggle('locked',!unlocked(i))
  if(!unlocked(i)){
   b.setAttribute('aria-label','Vezi cum deblochezi ingredientul '+ingredients[i][0])
   b.removeAttribute('aria-pressed')
   continue
  }
  b.removeAttribute('aria-label')
  b.disabled=ids.length===3&&!chosen.has(i)
  b.setAttribute('aria-pressed',String(chosen.has(i)))
 }
}
function fly(img){
 if(reduced||!img.animate)return
 const a=img.getBoundingClientRect(),b=$('brew').getBoundingClientRect()
 const x=b.x+b.width/2-a.x-a.width/2,y=b.y-a.y-a.height/2
 const copy=img.cloneNode()
 Object.assign(copy.style,{position:'fixed',left:a.x+'px',top:a.y+'px',width:a.width+'px',height:a.height+'px',objectFit:'contain',zIndex:10})
 document.body.append(copy)
 const flight=copy.animate([{transform:'none'},{transform:'translate('+x*.6+'px,'+(y-38)+'px) rotate(45deg)'},{transform:'translate('+x+'px,'+y+'px) scale(.1)'}],430)
 flight.onfinish=()=>{copy.remove();bounce()}
}
function bounce(){
 if(!reduced)$('pot').animate?.([{transform:'scale(1)'},{transform:'scale(1.09,.92)'},{transform:'scale(1)'}],280)
}
ingredients.forEach(([name],i)=>{
 const b=document.createElement('button'),img=icon(i)
 b.append(img,name)
 b.onclick=()=>{
  if(!unlocked(i)){
   track(secrets[i-basic]);note(290,0,.2,210)
   return
  }
  b.classList.remove('new')
  if(chosen.delete(i))note(330,0,.15,150)
  else if(chosen.size<3){
   chosen.add(i);fly(img);note(250+i*25,0,.19,620+i*36);note(160,.35,.13,390)
  }
  update()
 }
 $('ingredients').append(b)
})
shelf(false)
let frame,round,hits,begin,center,radius,position
function show(step){
 for(const id of ['pick','timing','result'])$(id).hidden=id!==step
}
function tick(t){
 const phase=Math.max(0,t-begin)/(1200-round*130)
 position=100*Math.abs((phase%2)-1)
 $('needle').style.left=position+'%'
 frame=requestAnimationFrame(tick)
}
function next(){
 $('round').textContent='Fierberea '+(round+1)+' din 3'
 center=[50,72,31][round]
 radius=18-round*3
 $('zone').style.left=center-radius+'%'
 $('zone').style.width=radius*2+'%'
 begin=performance.now()+200
 tick(begin)
}
$('start').onclick=()=>{
 note(210,0,.32,600)
 hits=round=0
 if(reduced){finish(true);return}
 show('timing')
 $('msg').textContent='Controlează focul'
 $('hit').focus({preventScroll:true})
 next()
}
$('hit').onclick=()=>{
 if(performance.now()<begin)return
 cancelAnimationFrame(frame)
 const good=Math.abs(position-center)<=radius
 if(good)hits++
 note(good?660:220,0,.24,good?990:110)
 bounce()
 $('msg').textContent=good?'Perfect!':'Ai ratat zona verde'
 if(++round===3)finish(false)
 else next()
}
$('skip').onclick=()=>finish(true)
function finish(skip){
 cancelAnimationFrame(frame)
 const secret=secrets.find(([,ids])=>ids.every(i=>chosen.has(i)))
 const fresh=secret&&!found.has(secret)
 if(secret){found.add(secret);write('recipe-'+secrets.indexOf(secret),'1')}
 update()
 show('result')
 track(null)
 const reward=$('reward')
 reward.replaceChildren()
 newIngredient=fresh&&secret!==final?prize(secret):null
 reward.hidden=!fresh
 if(fresh){
  if(secret===final)reward.textContent='✦ Maestru al poțiunilor · 9 / 9 ✦'
  else {
   const i=newIngredient
   reward.append(icon(i),'Ai deblocat ingredientul „'+ingredients[i][0]+'”')
  }
  note(1046,.52,.65)
 }
 $('again').textContent=fresh&&secret!==final?'Vezi ingredientele rare':'Prepară altă poțiune'
 $('pot').firstElementChild.alt='Poțiune'
 $('pot').firstElementChild.src=flask.src
 $('brew').hidden=true
 $('msg').textContent=fresh?'Rețetă secretă descoperită!':secret?secret[0]:'Creație proprie'
 $('grade').textContent=skip?'Poțiunea e gata!':['Fum de ucenic','Abur fermecat','Esență rară','Elixir perfect'][hits]+' · '+hits+'/3'
 $('formula').textContent=names([...chosen])
 $('title').value=secret?secret[0]:'Elixir de '+ingredients[[...chosen][0]][0].toLowerCase()
 ;[392,494,587,784].forEach((v,i)=>note(v,.11*i,.45))
 bounce()
 render()
}
$('again').onclick=()=>{
 chosen.clear()
 shelf(newIngredient!==null)
 for(const [i,b] of [...$('ingredients').children].entries())b.classList.toggle('new',i===newIngredient)
 show('pick');$('brew').hidden=false
 $('pot').firstElementChild.alt='Cazan'
 $('pot').firstElementChild.src='art/12.webp'
 update();note(330)
}
const canvas=document.createElement('canvas')
canvas.width=840;canvas.height=1050
function render(){
 const title=$('title').value.trim(),g=canvas.getContext('2d')
 $('save').hidden=!title
 if(!title)return
 g.clearRect(0,0,840,1050)
 if(paper.naturalWidth)g.drawImage(paper,0,0,840,1050)
 else {g.fillStyle='#ffe0ab';g.fillRect(0,0,840,1050)}
 g.strokeStyle='#7d4924';g.lineWidth=3;g.strokeRect(56,60,728,930);g.strokeRect(65,69,710,912)
 g.textAlign='center'
 function line(text,y,font,col='#48200d'){g.fillStyle=col;g.font=font;g.fillText(text,420,y,658)}
 line('H O P W A R T S   ✦   2 0 2 7',140,'bold 30px Georgia')
 line(title,258,'80px Caslon, Georgia','#752317')
 if(flask.naturalWidth)g.drawImage(flask,232,278,376,416)
 line($('grade').textContent,752,'42px Caslon, Georgia','#752317')
 line(names([...chosen]),822,'bold 38px Georgia')
 line(found.has(final)?'✦ Maestru al poțiunilor ✦':'Laboratorul de poțiuni',892,'48px Caslon, Georgia')
 line('Hops Gallery  ·  Galați',945,'italic 28px Georgia')
 $('save').href=canvas.toDataURL()
}
let redraw
$('title').oninput=()=>{
 $('save').hidden=!$('title').value.trim()
 clearTimeout(redraw);redraw=setTimeout(render,250)
}
$('save').onclick=()=>{clearTimeout(redraw);render()}
for(const img of [paper,flask])img.onload=()=>{if(!$('result').hidden)render()}
update()
})()
