window.barView=(()=>{
 const drawer=document.createElement('dialog')
 drawer.id='barShifts'
 drawer.setAttribute('aria-labelledby','barTitle')
 drawer.innerHTML=`<header><h2 id="barTitle">La robinet</h2><button aria-label="Închide">Închide</button></header>
 <div class="barScroll"><p id="barHelp"></p><div id="barRows"></div></div><div role="status" id="barStatus"></div>`
 document.body.append(drawer)
 const trigger=document.createElement('button')
 trigger.id='barOpen'
 const status=drawer.querySelector('#barStatus'),rows=drawer.querySelector('#barRows')
 const clock=t=>new Date(t).toLocaleTimeString('ro-RO',{timeZone:'Europe/Bucharest',hour:'2-digit',minute:'2-digit'})
 const times=['22:00','22:20','22:40','23:00','23:20','00:20','00:40','01:00','01:20','01:40','02:00','02:20','02:40']
 let timer,busy=false,data,version='',seq=0
 drawer.querySelector('button').onclick=()=>drawer.close()
 drawer.onclose=()=>{clearInterval(timer);seq++}
 function render(v){
  data=v
  const hash=JSON.stringify(v)
  if(hash===version)return
  version=hash
  const full=v.slots.reduce((n,r)=>n+r.people.length,0)
  drawer.querySelector('#barHelp').textContent=(admin?
    full+' din 26 de locuri ocupate. După fiecare tură de până la 01:00, confirmă separat fiecare voluntar înainte de premiere.':
    'Ai 20 de minute? Vino să torni bere cu încă un coleg. Doar pentru adulți. Fiecare aduce casei sale 15 puncte pe tură. Te poți retrage înainte să înceapă tura, până la 01:00.')+
    (v.locked?' Înscrierile s-au închis.':' La 01:00 închidem lista și acordăm în avans punctele pentru turele rămase.')
  rows.innerHTML=v.slots.map((s,i)=>{
   const mine=s.people.some(p=>p.mine)
   let actions=''
   if(!admin&&s.open&&(mine||s.people.length<2))actions='<button data-op="'+(mine?'barLeave':'barJoin')+'">'+(mine?'Mă retrag':'Mă înscriu')+'</button>'
   return (i===5?'<h3>23:40 – 00:20 · Pauză de Revelion</h3>':i===7?'<h3>După premiere · puncte în avans</h3>':'')+
    '<section data-slot="'+i+'" class="'+(mine?'mine':'')+'"><div class="barLine"><strong>'+clock(s.start)+' – '+clock(s.end)+'</strong><span>'+(mine?'Tura ta':s.people.length===2?'Complet':s.open?(2-s.people.length===1?'Un loc liber':'2 locuri libere'):'Închis')+'</span></div>'+
    s.people.map(p=>'<div class="barPerson">'+esc(p.name)+' · '+H[p.house]+(p.paid?' · <b>+15 ✓</b>':p.absent?' · Absent':'')+
      (admin&&s.mark?'<div><button data-op="barMark" data-pid="'+p.pid+'" data-yes="1" '+(p.paid?'disabled':'')+'>Prezent</button> <button data-op="barMark" data-pid="'+p.pid+'" '+(p.absent?'disabled':'')+'>Absent</button></div>':admin&&s.open?'<button data-op="barLeave" data-pid="'+p.pid+'">Eliberează locul</button>':'')+'</div>').join('')+actions+'</section>'
  }).join('')+(admin&&v.demo&&!v.locked&&!v.closed?'<button data-op="barPreview">Simulează ora 01:00</button>':'')
 }
 async function load(){
  const n=++seq
  try{const v=await api('barList');if(drawer.open&&seq===n)render(v)}
  catch(e){if(n===seq)status.textContent=e.message}
 }
 trigger.onclick=ev=>{ev.stopPropagation()
  status.textContent='';version='';rows.textContent='Se încarcă turele…'
  drawer.showModal();drawer.querySelector('.barScroll').scrollTop=0;load()
  timer=setInterval(()=>{if(!busy&&drawer.open&&!document.hidden)load()},10000)
 }
 rows.onclick=async ev=>{
  const b=ev.target.closest('button[data-op]')
  if(!b||busy)return
  const op=b.dataset.op,slot=Number(b.closest('section')?.dataset.slot),pid=Number(b.dataset.pid),present=!!b.dataset.yes
  const s=data.slots[slot],name=s?.people.find(p=>p.pid===pid)?.name
  const when=s?clock(s.start)+' – '+clock(s.end):''
  const prompt=op==='barJoin'?'Am cel puțin 18 ani și mă înscriu la bar între '+when+'.':op==='barMark'?name+' · '+when+' · '+(present?'Prezent (+15 p.)':'Absent (0 p.)')+'?':op==='barPreview'?'Blochezi lista de repetiție și simulezi ora 01:00?':'Eliberezi locul '+(admin?'pentru '+name:'tău')+' din tura '+when+'?'
  if(!confirm(prompt))return
  busy=true;seq++;b.disabled=true;status.textContent='Se salvează…'
  try{
   await api(op,{slot,pid,present,adult:op==='barJoin'})
   status.textContent=op==='barJoin'?'Te așteptăm la bar la '+clock(s.start)+'!':op==='barLeave'?'Locul e liber.':'Am actualizat lista.'
  }catch(e){status.textContent=e.message}
  finally{version='';await load();busy=false;b.disabled=false}
 }
 return s=>{
  const enabled=!!s&&!!s.barTimes&&(admin||s.event.current!==4)&&['games','pause','final'].includes(s.event.phase)
  if(!enabled){trigger.remove();if(drawer.open)drawer.close();return}
  const dest=admin?document.querySelector('#director'):document.querySelector('#passport')
  if(trigger.parentNode!==dest)dest.prepend(trigger)
  const mine=s.barTimes.slice().sort((a,b)=>a-b).map(i=>times[i])
  const text=admin?'Ture la bar · '+mine.length+' / 26':mine.length?'Turele tale la bar · '+mine.join(', '):s.now>=Date.parse('2027-01-01T01:00:00+02:00')?'Programul barului':'Dai o mână la bar? · +15 p.'
  if(trigger.textContent!==text)trigger.textContent=text
 }
})()
