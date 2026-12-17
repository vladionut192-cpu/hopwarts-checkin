let panelKey='',noticeKey=''
function director(s){
 const e=s.event,phase=e.phase,game=e.current,live=night.games.includes(game),final=phase==='final'
 const key=JSON.stringify([e,s.codes,s.assigned,s.scores,s.eligible])
 if(panelKey===key)return
 panelKey=key
 const draft=['step','team','delta'].map(id=>[id,$('#'+id)?.value,document.activeElement?.id===id])
 const box=$('#director'),keep=[...box.querySelectorAll('details[open]')].map(n=>n.id)
 const btn=(action,text)=>'<button data-command="'+action+'">'+text+'</button>'
 const path=night.routes[game]
 let actions=''
 if(phase==='arrival'||phase==='closed')actions=btn('doors',phase==='closed'?'Deschide porțile':'Închide temporar intrarea')+(phase==='arrival'?btn('ceremony','Începe ceremonia'):'')
 if(phase==='hat')actions='<a class="entry" href="/palaria/">Pregătește lista și cheamă invitații →</a>'+btn('games','Încheie ceremonia')
 if(phase==='games'||phase==='pause'){
  if(live){
   if(game===8||game===12)actions+='<a class="entry" href="'+path+'">Pornește runda cronometrată →</a>'
   if(game===9)actions+='<a href="/boggart/">Deschide biletele de mimă</a>'
   actions+=btn('finish','Validează și încheie proba')+'<details id="skipStep"><summary>Proba nu se mai joacă?</summary>'+btn('skip','Încheie fără scor automat')+'</details>'
  }else{
   if(phase==='games'){
    const left=night.games.filter(i=>!e.done.includes(i))
    if(left.length)actions+='<select id="step" aria-label="Probă">'+left.map(i=>'<option value="'+i+'">'+night.names[i]+'</option>').join('')+'</select>'+btn('start','Deschide proba')
   }
   actions+=btn(phase==='games'?'pause':'resume',phase==='games'?'Pauză':'Reia competiția')+'<br><a href="/palaria/">Repartizează un întârziat</a><br>'
   if(!e.midnight)actions+=btn('midnight','Numărătoare de Anul Nou')
   actions+='<details id="awards"><summary>Premiere și închiderea Cupei</summary><p>După premiere, punctajul rămâne definitiv.</p>'+btn('final','Blochează scorurile și începe premierea')+'</details>'
  }
 }
 const scores=night.houses.map((h,k)=>'<b><i></i>'+h+' <strong>'+s.scores[k]+'</strong></b>').join('')
 const ledger=s.ledger.slice().reverse().map(v=>'<p>'+(v.step?night.names[v.step]:'Corecție')+' · '+(v.auto?'Validare':'Manual')+'<br>'+v.points.map((n,k)=>n?night.houses[k]+' '+(n>0?'+':'')+n:'').filter(Boolean).join(' · ')+'</p>').join('')
 const test=night.demo?'<a target="_blank" rel="noopener" href="/quiz/#repetitie='+s.demoKey+'">Deschide un telefon fictiv ↗</a><br>'+btn('demoReset','Reia repetiția')+btn('exit','Revino la seara reală'):btn('demo','Intră în repetiție')
 box.innerHTML='<h1>Panoul Directorului</h1><a id="tv" target="_blank" rel="opener" href="/palaria/#proiectie">Deschide televizorul ↗</a><div class="roll"><span><strong>'+s.count+' / '+s.codes.length+'</strong> conectați</span><span><strong>'+s.assigned+'</strong> repartizați</span></div><div class="panel"><small>'+night.phases[phase]+'</small>'+(live?'<h2>'+night.names[game]+'</h2>':'<br>')+actions+'</div><div class="scores">'+scores+'</div>'+
 (phase==='games'?'<details id="manual"><summary>Punctaj manual și corecții</summary><p>Quizul, seiful și vrăjile se calculează automat.</p><select aria-label="Casa" id="team">'+night.houses.map((h,k)=>'<option value="'+k+'">'+h+'</option>').join('')+'</select><input id="delta" type="number" placeholder="Puncte, inclusiv negative">'+btn('adjust','Aplică punctajul')+'</details>':'')+
 '<details id="history"><summary>Ultimele scoruri</summary>'+ledger+'</details><details id="people"><summary>Prezență și telefoane</summary>'+s.codes.map(([id,n,on])=>'<div class="row">'+esc(n)+(on?(!live&&!final?'<button onclick="release('+id+')">Deblochează</button>':' ✓'):' · neconectat')+'</div>').join('')+'</details>'+
 (!night.demo?'<a href="/capsula/">Expeditorul capsulei</a> · <a href="/card/organizator/">Portrete aprobate</a>':'')+'<div class="panel practice">'+test+'</div>'
 for(const [id,value,focused] of draft){
  const field=$('#'+id)
  if(!field||value==null)continue
  if(field.options&&![...field.options].some(o=>o.value===value))continue
  field.value=value
  if(focused)field.focus({preventScroll:true})
 }
 for(const id of keep)if($('#'+id))$('#'+id).open=true
 box.onclick=async ev=>{
  const action=ev.target.dataset.command
  if(!action||busy)return
  if(action==='demo'||action==='exit'){
   if(action==='demo')sessionStorage.testNight='host'
   else sessionStorage.removeItem('testNight')
   location.reload();return
  }
  const fields={action,rev:e.rev}
  let prompt=ev.target.textContent+'?'
  if(action==='start'){fields.step=Number($('#step').value);prompt='Deschizi „'+night.names[fields.step]+'” pentru toată sala?'}
  if(action==='adjust'){
   fields.house=Number($('#team').value);fields.delta=Number($('#delta').value)
   if(!Number.isInteger(fields.delta)||!fields.delta||Math.abs(fields.delta)>1000)return alert('Introdu un număr întreg între −1000 și 1000, diferit de zero.')
   prompt=night.houses[fields.house]+' · '+(fields.delta>0?'+':'')+fields.delta+' puncte?'
  }
  if(action==='skip')prompt='Închizi definitiv proba fără a prelua rezultatul automat? Punctele manuale rămân.'
  if(action==='midnight')prompt='Începi numărătoarea? Durează 12 secunde la repetiții. În ultimul minut din 2026 se sincronizează cu ora 00:00.'
  if(action==='final')prompt='Blochezi definitiv punctajele și începi premierea pe toate ecranele?'
  if(!confirm(prompt))return
  busy=true
  try{
   await api(action==='demoReset'?action:'control',fields)
   if(action==='demoReset')location.reload()
   last='';panelKey=''
  }catch(err){alert(err.message)}finally{busy=false}
 }
}
function nightView(s){
 if(s.house&&!admin)document.body.dataset.house=H.indexOf(s.house)
 else delete document.body.dataset.house
 const e=s.event,waiting=!admin&&!s.house,quiz=e.current===4&&!waiting
 const blocked=waiting||!!admin&&!quiz
 $('#director').hidden=!admin
 if(admin)director(s)
 $('#waiting').hidden=!waiting
 $('#app').hidden=blocked
 $('#dock').hidden=!!admin||waiting||!['lobby','done'].includes(s.stage)
 if($('#dock').hidden)menu(false)
 if(waiting){
  if(!$('#waiting iframe'))$('#waiting').innerHTML='<p role="status"></p><iframe title="Cupa și probele" src="/clasament/?asteptare"></iframe>'
  const note='Bun venit, '+s.label+'! '+(e.phase==='hat'?'Privește Pălăria pe televizor. Casa ta va apărea aici.':e.phase==='arrival'?'După ceremonie, casa ta va apărea aici.':'Cere gazdei să te repartizeze.')
  if($('#waiting p').textContent!==note)$('#waiting p').textContent=note
 }else if($('#waiting iframe'))$('#waiting').replaceChildren()
 if(blocked){
  window.eveningHide();window.portraitEditor?.hide()
  $('#alert').hidden=true;last='';return true
 }
 if(!admin){
  if(e.phase==='final'||e.current>1)$('#unveil')?.remove()
  const k='verdict-'+s.id+'-'+s.label
  if(!localStorage[k]&&['hat','games','pause'].includes(e.phase)&&s.stage==='lobby'&&e.current<2&&!$('#unveil')){
   const i=H.indexOf(s.house),el=document.createElement('section')
   el.id='unveil';el.innerHTML='<div class="flag" style="--pos:'+i*100/3+'%"></div><h1>'+s.house+'!</h1><p>Bun venit în casa ta, '+esc(s.label)+'!</p><button class="entry">Creează-ți portretul magic</button><button class="quiet">Mai târziu</button>'
   el.onclick=ev=>{if(ev.target.tagName==='BUTTON'){el.remove();if(ev.target.classList.contains('entry')){document.querySelector('[data-tab=pass]').click();$('#passport').scrollIntoView()}}}
   document.body.append(el);magic.burst(el.querySelector('.flag'),i);localStorage[k]='1'
  }
  if(s.stage!=='lobby')$('#unveil')?.remove()
  const enabled=e.midnight&&s.now>=e.midnight
  $('#capsuleLink').hidden=!enabled||!!night.demo
  const key=[e.phase,e.current,!!enabled].join('/')
  $('#alert').hidden=s.stage!=='lobby'
  if(key!==noticeKey){
   noticeKey=key
   const dest=night.routes[e.current]
   if(night.games.includes(e.current)&&!document.hidden)window.scrollTo(0,0)
   $('#alert').innerHTML=enabled&&!night.demo&&!night.games.includes(e.current)&&!['pause','final'].includes(e.phase)?'<a href="/capsula/">Scrie-ți pentru 2027 →</a>':e.phase==='pause'?'Pauză · revenim în curând':e.phase==='final'?'<a href="/clasament/">Vezi clasamentul final →</a>':night.games.includes(e.current)?'<small>Acum în sală</small><br>'+night.names[e.current]+(dest&&e.current!==4?'<a class="entry" href="'+dest+'">Participă →</a>':e.current===4?' · întrebările apar aici':'<a href="/clasament/#proba-'+e.current+'">Regulament →</a>'):''
  }
  night.update(e,s.now,s.scores)
 }
 return false
}
