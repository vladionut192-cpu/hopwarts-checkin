;(()=>{
const $=id=>document.getElementById(id)
const ingredients=[['Hibiscus',343],['Lime',93],['Ienupăr',237],['Mentă',161],['Portocală',26],['Miere',42],['Coriandru',61],['Piper roz',325],['Cardamom',121],['Gin',200],['Rom',31],['Vodcă',260]]
const chosen=new Set()
function update(){
 const ids=[...chosen]
 const hue=ids.reduce((v,i)=>v+ingredients[i][1],0)%360
 $('cauldron').style.setProperty('--liquid',ids.length?'hsl('+hue+',80%,60%)':'#34455a')
 $('level').textContent=ids.length+' / 3'
 $('create').disabled=ids.length!==3
 $('recipe').hidden=true
 for(const [i,b] of [...$('ingredients').children].entries()){
  b.disabled=ids.length===3&&!chosen.has(i)
  b.setAttribute('aria-pressed',String(chosen.has(i)))
 }
}
ingredients.forEach(([name],i)=>{
 const b=document.createElement('button');b.textContent=name
 b.onclick=()=>{if(chosen.has(i))chosen.delete(i);else chosen.add(i);update()}
 $('ingredients').append(b)
})
$('title').oninput=()=>$('recipe').hidden=true
$('mix').onsubmit=async e=>{
 e.preventDefault()
 const title=$('title').value.trim()
 if(!title||chosen.size!==3){$('title').focus();return}
 const ids=[...chosen],c=$('label'),g=c.getContext('2d')
 const bg=new Image();bg.src='/assets/pergament.webp'
 try{await Promise.all([bg.decode(),document.fonts.ready])}catch{}
 if(title!==$('title').value.trim()||String(ids)!==String([...chosen]))return
 g.clearRect(0,0,840,1050)
 if(bg.naturalWidth)g.drawImage(bg,0,0,840,1050)
 else {g.fillStyle='#ffe0ab';g.fillRect(0,0,840,1050)}
 g.strokeStyle='#7d4924';g.lineWidth=3;g.strokeRect(56,60,728,930);g.strokeRect(65,69,710,912)
 g.textAlign='center'
 function line(text,y,font,col='#48200d'){g.fillStyle=col;g.font=font;g.fillText(text,420,y,658)}
 line('H O P W A R T S   ✦   2 0 2 7',140,'bold 30px Georgia')
 line(title,260,'80px Caslon, Georgia','#752317')
 g.save();g.beginPath();g.moveTo(362,340);g.lineTo(362,433);g.arc(420,564,143,-1.99,-1.15,true);g.lineTo(478,340);g.closePath()
 g.strokeStyle='#442c1c';g.lineWidth=9;g.stroke();g.clip()
 const grad=g.createLinearGradient(0,475,0,710)
 ids.forEach((v,i)=>grad.addColorStop(i/2,'hsl('+ingredients[v][1]+',66%,40%)'))
 g.fillStyle=grad;g.fillRect(260,475,320,245)
 g.fillStyle='#fff9da99';g.beginPath();g.ellipse(353,535,13,39,.32,0,7);g.fill();g.restore()
 g.fillStyle='#63391e';g.fillRect(346,319,148,34)
 line('✦',605,'88px Georgia','#ffeaac')
 line(ids.map(i=>ingredients[i][0]).join(' · '),796,'bold 38px Georgia')
 line('Laboratorul de poțiuni',892,'48px Caslon, Georgia')
 line('Hops Gallery  ·  Galați',945,'italic 28px Georgia')
 $('save').href=c.toDataURL();$('recipe').hidden=false
 $('recipe').scrollIntoView({block:'center',behavior:'smooth'})
}
$('clear').onclick=()=>{chosen.clear();$('title').value='';update()}
update()
})()
