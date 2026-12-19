let panelKey='',noticeKey='',voiceContext,recordings,waitingForRev=-1,until=0
async function readyVoice(){
 voiceContext??=new AudioContext()
 await voiceContext.resume()
 if(!recordings){
  recordings=Promise.all(Array.from({length:12},async(_,i)=>{
   const r=await fetch('/palaria/audio/'+i+'.mp3')
   if(!r.ok)throw Error('Voce indisponibilă')
   return voiceContext.decodeAudioData(await r.arrayBuffer())
  })).catch(e=>{recordings=null;throw e})
 }
 return recordings
}
function say(clips,i,delay){
 const audio=voiceContext.createBufferSource()
 audio.buffer=clips[i]
 audio.connect(voiceContext.destination)
 audio.start(voiceContext.currentTime+Math.max(0,delay))
}
async function announceOne(k,hat){
 if(busy||waitingForRev>=hat.rev||Date.now()+offset<Math.max(until,hat.at+7600))return
 busy=true
 const voice=readyVoice().catch(()=>null)
 document.querySelectorAll('[data-person]').forEach(b=>b.disabled=true)
 try{
  const v=await api('hatOne',{k,rev:hat.rev})
  waitingForRev=hat.rev
  until=v.at+7600
  if(v.speaker==='local'){
   const clips=await voice
   if(!clips){alert('Repartizarea a fost salvată. Vocea nu a pornit. Poți repeta anunțul din lista celor repartizați.');return}
   const delay=(v.at-Date.now()-offset)/1000,i=4+(v.n-1)%8
   if(delay+4.8>clips[i].duration)say(clips,i,delay)
   else if(delay+4.8>clips[8].duration)say(clips,8,delay)
   say(clips,v.h,delay+4.9)
  }
 }catch(err){alert(err.message)}
 finally{busy=false;panelKey=''}
}
function director(s){
 const e=s.event,phase=e.phase,game=e.current,live=night.games.includes(game),final=phase==='final'
 const hat=s.hat||{seen:[],shown:[],rev:0,at:0}
 const locked=hat.rev<=waitingForRev||s.now<Math.max(until,hat.at+7600)
 const key=JSON.stringify([e,s.codes,hat,locked,s.scores,s.eligible,s.safe])
 if(panelKey===key)return
 panelKey=key
 const draft=['team','delta','searchGuest','directorMsg'].map(id=>[id,$('#'+id)?.value,document.activeElement?.id===id])
 const box=$('#director'),keep=[...box.querySelectorAll('details[open]')].map(n=>n.id)
 const btn=(action,text)=>'<button data-command="'+action+'">'+text+'</button>'
 const toggle=(action,text,on,disabled=false)=>'<button role="switch" aria-checked="'+on+'" data-command="'+action+'" '+(disabled?'disabled':'')+'>'+text+'</button>'
 const names=[...s.codes].sort((a,b)=>a[1].localeCompare(b[1],'ro'))
 const remaining=names.filter(([id])=>!hat.seen.includes(Number(id)))
 const list=remaining.map(([id,n])=>'<button data-person="'+id+'" '+(locked?'disabled':'')+'>'+esc(n)+'</button>').join('')
 const latest=hat.seen.at(-1),person=s.codes.find(([id])=>Number(id)===latest)
 const verdict=person?'<p role="status">'+esc(person[1])+' · '+(H[hat.shown.at(-1)]||'Pălăria se gândește…')+'</p>':''
 const roster=verdict+(list?'<input id="searchGuest" type="search" aria-label="Caută invitat" placeholder="Caută un nume" autocomplete="off"><div class="roster">'+list+'</div><p id="noGuest" hidden>Niciun nume găsit.</p>':'<p>Toți invitații au fost repartizați.</p>')
 const past=hat.seen.map((id,j)=>{
  const name=s.codes.find(c=>Number(c[0])===id)?.[1],h=hat.shown[j]
  return '<div class="row">'+esc(name)+' · '+(H[h]||'…')+(h!=null?'<button data-repeat="'+h+'" '+(locked?'disabled':'')+'>Repetă</button>':'')+'</div>'
 }).reverse().join('')
 let actions=''
 if(phase==='arrival'||phase==='closed')actions=toggle('doors','Intrare invitați',phase==='arrival')+toggle('ceremony','Începe ceremonia',false,phase==='closed')
 if(phase==='hat')actions=toggle('games','Ceremonie',true,!hat.seen.length||locked)+'<p class="hint">Apasă pe un nume pentru anunț. Oprește ceremonia pentru a începe jocurile.</p>'+roster
 if(phase==='games'||phase==='pause'){
  if(live){
   actions=toggle('finish',night.names[game],true)
   if([8,12,9].includes(game))actions+='<a class="entry" href="'+night.routes[game]+'">'+(game===9?'Bilete de mimă':'Pornește cronometrul')+'</a>'
   actions+='<details id="skipStep"><summary>Anulează proba</summary>'+btn('skip','Încheie fără scor automat')+'</details>'
  }else{
   actions=toggle(phase==='games'?'pause':'resume','Pauză',phase==='pause')
   if(phase==='games'){
    actions+='<p class="hint">Probele sunt deschise. Invitații pot juca în orice ordine.</p>'
    if(!e.done.includes(4))actions+=toggle('start','Quizul Caselor',false,locked)
   }
   if(!e.midnight)actions+=btn('midnight','Numărătoare de Anul Nou')
   if(list)actions+='<details id="late"><summary>Invitați întârziați</summary>'+roster+'</details>'
   actions+='<details id="awards"><summary>Premiere</summary>'+btn('final','Închide Cupa și începe premierea')+'</details>'
  }
 }
 if(phase==='games'&&!live){
  actions+='<details id="party"><summary>Surprize în sală</summary>'+
   (e.surprise?'<p>Surpriză activă</p>'+btn('stop','Oprește surpriza'):
   btn('frost','Înghețul umbrelor')+btn('rain','Ploaia de aur · 20 s')+btn('eclipse','Eclipsă · Lumos')+
   '<input id="directorMsg" maxlength="220" aria-label="Mesajul Directorului" placeholder="Mesaj pentru toată sala">'+btn('message','Trimite pe ecrane'))+'</details>'
 }
 if(s.undo&&['games','pause'].includes(phase)){
  const changes=s.undo.points.map((n,k)=>n?night.houses[k]+' '+(n>0?'+':'')+n:'').filter(Boolean).join(' · ')
  actions+='<details id="undoScore"><summary>Corectează ultimul punctaj manual</summary>'+btn('undo','Anulează · '+changes)+'</details>'
 }
 const scores=night.houses.map((h,k)=>'<b><i></i>'+h+' <strong>'+s.scores[k]+'</strong></b>').join('')
 const ledger=s.ledger.slice().reverse().map(v=>'<p>'+(v.step?night.names[v.step]:'Corecție')+' · '+(v.auto?'Validare':'Manual')+'<br>'+v.points.map((n,k)=>n?night.houses[k]+' '+(n>0?'+':'')+n:'').filter(Boolean).join(' · ')+'</p>').join('')
 const test=night.demo?'<a target="_blank" rel="noopener" href="/quiz/#repetitie='+s.demoKey+'">Deschide un telefon fictiv ↗</a><br>'+btn('demoReset','Reia repetiția')+btn('exit','Revino la seara reală'):btn('demo','Intră în repetiție')
 box.innerHTML='<div class="directorHead"><h1>Director</h1><a href="/muzica/">♫ Muzică</a><a id="tv" target="_blank" rel="opener" href="/palaria/#proiectie">Deschide TV ↗</a></div>'+
 '<div class="tally">'+s.count+' / '+s.codes.length+' conectați · '+s.assigned+' repartizați</div>'+
 '<div class="panel">'+(phase==='hat'?'':'<small>'+night.phases[phase]+'</small>')+actions+'</div>'+
 (['games','pause','final'].includes(phase)?'<div class="scores">'+scores+'</div>':'')+
 (s.safe?'<details id="safe"><summary>Gringotts · '+s.safe.unlocked.filter(Boolean).length+' / 4 case'+(s.safe.order?.length?' · '+s.safe.order.map(h=>night.houses[h]).join(', '):'')+'</summary><a class="entry" href="/gringotts/?preview">Vezi animația seifului</a><p>O cifră e pe medalion și una în Camera Secretelor de pe hartă. Ascunde celelalte două în bar.</p><details id="showSafe"><summary>Arată codul '+(night.demo?'de repetiție':'serii')+'</summary><strong style="font:32px Georgia;letter-spacing:.25em">'+esc(s.safe.code)+'</strong><p>În decor · '+esc(s.safe.engraving)+' · Hartă · '+esc(s.safe.mapDigit)+'</p><p>De ascuns în bar · '+esc(s.safe.code.replace(s.safe.engraving,'').replace(s.safe.mapDigit,'').split('').sort().join(' · '))+'</p></details>'+night.houses.map((name,i)=>'<p>'+name+(s.safe.unlocked[i]?' · ✓ +150 puncte':' · Seif închis')+'</p>').join('')+'</details>':'')+
 (past?'<details id="announced"><summary>Repartizați · '+hat.seen.length+'</summary>'+past+'</details>':'')+
 (phase==='games'?'<details id="manual"><summary>Punctaj manual și corecții</summary><p>Quizul, seiful, vrăjile, duelurile și bila aurie se calculează automat.</p><select aria-label="Casa" id="team">'+night.houses.map((h,k)=>'<option value="'+k+'">'+h+'</option>').join('')+'</select><input id="delta" type="number" placeholder="Puncte, inclusiv negative">'+btn('adjust','Aplică punctajul')+'</details>':'')+
 '<details id="extras"><summary>Mai multe opțiuni</summary><details id="history"><summary>Ultimele scoruri</summary>'+ledger+'</details><details id="people"><summary>Prezență și telefoane</summary>'+s.codes.map(([id,n,on])=>'<div class="row">'+esc(n)+(on?(!live&&!final?'<button onclick="release('+id+')">Deblochează</button>':' ✓'):' · neconectat')+'</div>').join('')+'</details>'+
 (!night.demo?'<a href="/capsula/">Expeditorul capsulei</a> · <a href="/card/organizator/">Portrete aprobate</a>':'')+'<div class="panel practice">'+test+'</div></details>'
 for(const [id,value,focused] of draft){
  const field=$('#'+id)
  if(!field||value==null)continue
  if(field.options&&![...field.options].some(o=>o.value===value))continue
  field.value=value
  if(focused)field.focus({preventScroll:true})
 }
 for(const id of keep)if($('#'+id))$('#'+id).open=true
 const search=$('#searchGuest')
 if(search){
  const fold=v=>v.trim().toLowerCase().normalize('NFD').replace(/\p{M}/gu,'')
  search.oninput=()=>{
   let matches=0
   for(const b of box.querySelectorAll('[data-person]')){
    b.hidden=!fold(search.value).split(/\s+/).every(word=>fold(b.textContent).includes(word))
    if(!b.hidden)matches++
   }
   $('#noGuest').hidden=!!matches
  }
  search.oninput()
 }
 box.onclick=async ev=>{
  if(ev.target.dataset.person!=null){
   if(search)search.value=''
   return announceOne(Number(ev.target.dataset.person),hat)
  }
  if(ev.target.dataset.repeat!=null){
   try{say(await readyVoice(),Number(ev.target.dataset.repeat),0)}catch{alert('Nu pot reda vocea pe acest dispozitiv.')}
   return
  }
  const action=ev.target.dataset.command
  if(!action||busy)return
  if(action==='demo'||action==='exit'){
   if(action==='demo')sessionStorage.testNight='host'
   else sessionStorage.removeItem('testNight')
   location.reload();return
  }
  const fields={action,rev:e.rev}
  let prompt=ev.target.textContent+'?'
  if(action==='undo')fields.at=s.undo.at
  if(['rain','eclipse','message','frost','stop'].includes(action)){
   fields.action='surprise';fields.kind=action
   if(action==='message'){
    fields.text=$('#directorMsg').value.trim()
    if(!fields.text)return alert('Scrie un mesaj.')
    prompt='Trimiți tuturor participanților „'+fields.text+'”?'
   }
  }
  if(action==='start'){fields.step=4;prompt='Deschizi „'+night.names[fields.step]+'” pentru toată sala?'}
  if(action==='adjust'){
   fields.house=Number($('#team').value);fields.delta=Number($('#delta').value)
   if(!Number.isInteger(fields.delta)||!fields.delta||Math.abs(fields.delta)>1000)return alert('Introdu un număr întreg între −1000 și 1000, diferit de zero.')
   prompt=night.houses[fields.house]+' · '+(fields.delta>0?'+':'')+fields.delta+' puncte?'
  }
  if(action==='skip')prompt='Închizi definitiv proba fără a prelua rezultatul automat? Punctele manuale rămân.'
  if(action==='midnight')prompt='Începi numărătoarea? Durează 12 secunde la repetiții. În ultimul minut din 2026 se sincronizează cu ora 00:00.'
  if(action==='final')prompt='Blochezi definitiv punctajele și începi premierea pe toate ecranele?'
  if(action==='games')prompt='Închei ceremonia și deschizi jocurile? Doar quizul va aștepta startul tău.'
  if(action==='finish')prompt='Validezi punctajul și închei proba „'+night.names[game]+'”?'
  if(!['doors','ceremony','pause','resume','start'].includes(action)&&!confirm(prompt))return
  busy=true
  try{
   await api(action==='demoReset'?action:'control',fields)
   if(action==='message'&&$('#directorMsg'))$('#directorMsg').value=''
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
  document.getElementById('musicLink').hidden=!['games','pause'].includes(e.phase)
  document.getElementById('duelLink').hidden=e.phase!=='games'
  $('#capsuleLink').hidden=!enabled||!!night.demo
  const key=[e.phase,e.current,!!enabled].join('/')
  $('#alert').hidden=s.stage!=='lobby'
  if(key!==noticeKey){
   noticeKey=key
   $('#alert').innerHTML=enabled&&!night.demo&&!night.games.includes(e.current)&&!['pause','final'].includes(e.phase)?'<a href="/capsula/">Scrie-ți pentru 2027 →</a>':e.phase==='pause'?'Pauză · revenim în curând':e.phase==='final'?'<a href="/clasament/">Vezi clasamentul final →</a>':''
  }
  night.update(e,s.now,s.scores)
 }
 return false
}
