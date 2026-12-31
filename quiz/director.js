const hatLines=[4,5,6,7,9,10,11,13,14,8]
let panelKey='',noticeKey='',voiceContext,recordings,waitingForRev=-1,until=0,note='',noteTimer
const serverNow=()=>Date.now()+offset
const secondsTo=t=>Math.max(0,Math.ceil((t-serverNow())/1000))
function setNote(text,keep=false){
 note=text
 clearTimeout(noteTimer)
 if(text&&!keep)noteTimer=setTimeout(()=>setNote(''),6000)
 const el=$('#dirStatus')
 if(el){el.textContent=text;el.hidden=!text}
}
// Actualizează numărătorile din panou și redesenează când un buton trebuie să se activeze.
setInterval(()=>{
 if(!admin||!state||$('#director').hidden)return
 let expired=false
 for(const el of document.querySelectorAll('[data-until]')){
  const left=secondsTo(Number(el.dataset.until))
  el.textContent=el.dataset.label.replace('#',left)
  if(!left)expired=true
 }
 if(expired){panelKey='';director(state)}
},500)
async function refresh(){
 try{const t=Date.now(),s=await api('state');offset=s.now-(t+Date.now())/2;last='';panelKey='';draw(s)}catch{}
}
async function readyVoice(){
 voiceContext??=new AudioContext()
 await voiceContext.resume()
 if(!recordings){
  recordings=Promise.all(Array.from({length:15},async(_,i)=>{
   const r=await fetch('/palaria/audio/'+i+'.mp3?v=2')
   if(!r.ok)throw Error('Voce indisponibilă')
   return voiceContext.decodeAudioData(await r.arrayBuffer())
  })).catch(e=>{recordings=null;throw e})
 }
 return recordings
}
function say(clips,i,delay,gain=1){
 const audio=voiceContext.createBufferSource()
 audio.buffer=clips[i]
 const level=voiceContext.createGain();level.gain.value=gain
 audio.connect(level).connect(voiceContext.destination)
 audio.start(voiceContext.currentTime+Math.max(0,delay))
}
const hatFree=hat=>Math.max(until,hat.at+(hat.revealMs||4900)+2700)
async function announceOne(k,hat,name){
 if(busy)return setNote('Se salvează comanda anterioară…')
 if(waitingForRev>=hat.rev)return setNote('Se confirmă anunțul anterior. Încearcă din nou într-o secundă.')
 if(serverNow()<hatFree(hat))return setNote('Pălăria încă vorbește. Poți alege următorul nume în '+secondsTo(hatFree(hat))+' s.')
 busy=true
 const voice=readyVoice().catch(()=>null)
 document.querySelectorAll('[data-person]').forEach(b=>b.disabled=true)
 setNote('Se trimite '+name+' la Pălărie…',true)
 try{
  await hatAudio.load()
  const v=await api('hatOne',{k,rev:hat.rev})
  waitingForRev=hat.rev
  until=v.at+(v.revealMs||4900)+2700
  setNote('')
  if(v.speaker==='local'){
   const clips=await voice
   if(!clips){setNote('Repartizarea a fost salvată, dar vocea nu a pornit. Poți repeta anunțul din lista celor repartizați.');return}
   if(v.voice){
    const line=await hatAudio.decode(voiceContext,v.voice).catch(()=>{setNote('Replica personală nu s-a încărcat. Reîncarcă pagina.');return clips[8]})
    const start=Math.max(0,(v.at-serverNow())/1000)
    say([line],0,start,hatAudio.gain)
    say(clips,v.h,Math.max(start+line.duration+.35,(v.at+v.revealMs-serverNow())/1000))
    return
   }
   const delay=(v.at-Date.now()-offset)/1000,i=hatLines[(v.n-1)%hatLines.length]
   if(delay+4.8>clips[i].duration)say(clips,i,delay)
   else if(delay+4.8>clips[8].duration)say(clips,8,delay)
   say(clips,v.h,delay+4.9)
  }
 }catch(err){setNote(err.message)}
 finally{busy=false;panelKey='';refresh()}
}
function nextStep(s,o){
 const {e,phase,game,live,hat,remaining,hatLocked,quizDone,midnightLive,finalAt}=o
 if(e.tie)return ['Moarte subită','Doar casele la egalitate răspund. Dacă nimeni nu nimerește, toate rămân în joc.']
 if(midnightLive)return ['La mulți ani!','Jocul se reia după numărătoare.']
 if(phase==='closed')return ['Porțile sunt închise','Când încep să sosească invitații, deschide intrarea. Telefoanele lor vor afișa lista de nume.']
 if(phase==='arrival')return ['Primirea invitaților',s.count+' din '+s.codes.length+' invitați și-au ales numele pe telefon. Când sala e pregătită, pornește ceremonia Pălăriei.']
 if(phase==='hat'){
  if(!remaining)return ['Toți au fost repartizați','Oprește ceremonia ca să deschizi jocurile pe toate telefoanele.']
  if(hatLocked)return ['Pălăria anunță…','Așteaptă să termine, apoi alege următorul nume. Au mai rămas '+remaining+'.']
  return ['Ceremonia Pălăriei','Apasă pe numele invitatului care urcă la Pălărie. Anunțul durează între 8 și 20 de secunde. Au mai rămas '+remaining+'.']
 }
 if(phase==='final')return ['Premierea a început','Scorurile sunt blocate și clasamentul final apare pe toate ecranele.']
 if(phase==='pause')return ['Pauză','Telefoanele arată „Revenim în curând”. Oprește pauza ca să reiei competiția.']
 if(live&&game===4)return quizDone?['Quizul s-a terminat','Apasă „Validează quizul” ca punctele să intre în Cupă.']:['Quizul Caselor e în desfășurare','Controlezi întrebările din blocul de sus. La final validezi punctajul aici.']
 if(live)return [night.names[game]+' e în desfășurare','Când proba se termină, validează punctajul.']
 if(midnightLive)return ['La mulți ani!','Numărătoarea rulează pe toate ecranele. Premierea se poate porni la scurt timp după.']
 if(e.midnight)return ['Anul Nou a sosit','Când ești gata, închide Cupa și începe premierea.']
 if(!e.done.includes(4))return ['Competiția','Jocurile libere sunt deschise pe telefoane. Pornește Quizul Caselor când toată sala e atentă.']
 return ['Competiția','Quizul s-a încheiat, iar jocurile libere continuă. La miezul nopții pornește numărătoarea.']
}
function director(s){
 if(s.event.phase==="hat"&&admin)hatAudio.load().catch(()=>{})
 const e=s.event,phase=e.phase,game=e.current,live=night.games.includes(game),final=phase==='final'
 const hat=s.hat||{seen:[],shown:[],rev:0,at:0}
 const now=serverNow()
 const hatLocked=hat.rev<=waitingForRev||now<hatFree(hat)
 const quizDone=live&&game===4&&s.total&&s.i+1===s.total&&s.end&&now>=s.end
 const finalFrom=e.midnight?e.midnight+14000:0,finalLocked=now<=finalFrom
 const midnightLive=!!e.midnight&&finalLocked
 const warning=e.targetTime&&now>=e.targetTime-900000&&now<e.targetTime
 const key=JSON.stringify([warning,e,s.tiebreak&&s.stage,s.photos,s.upcoming,s.codes,hat,hatLocked,quizDone,finalLocked,s.scores,s.eligible,s.safe,s.count])
 if(panelKey===key)return
 panelKey=key
 const draft=['stepScore','team','delta','searchGuest','directorMsg','newGuest'].map(id=>[id,$('#'+id)?.value,document.activeElement?.id===id])
 const box=$('#director'),keep=[...box.querySelectorAll('details[open]')].map(n=>n.id)
 const btn=(action,text,cls='',disabled=false)=>'<button data-command="'+action+'"'+(cls?' class="'+cls+'"':'')+(disabled?' disabled':'')+'>'+text+'</button>'
 const toggle=(action,text,on,disabled=false,help='')=>'<button role="switch" aria-checked="'+on+'" data-command="'+action+'" '+(disabled?'disabled':'')+'><span>'+text+(help?'<small>'+help+'</small>':'')+'</span></button>'
 const wait=(until,label)=>'<span data-until="'+until+'" data-label="'+label+'">'+label.replace('#',secondsTo(until))+'</span>'
 const names=[...s.codes].sort((a,b)=>a[1].localeCompare(b[1],'ro'))
 const remainingList=names.filter(([id])=>!hat.seen.includes(Number(id)))
 const list=remainingList.map(([id,n])=>'<button data-person="'+id+'" '+(hatLocked?'disabled':'')+'>'+esc(n)+'</button>').join('')
 const latest=hat.seen.at(-1),person=s.codes.find(([id])=>Number(id)===latest)
 const verdict=person?'<p class="verdict" role="status">'+esc(person[1])+' · <b>'+(H[hat.shown.at(-1)]||'Pălăria se gândește…')+'</b></p>':''
 const lockLine=hatLocked&&list?'<p class="hint wait">'+(hat.rev<=waitingForRev?'Se confirmă anunțul…':wait(hatFree(hat),'Următorul nume se poate alege în # s'))+'</p>':''
 const roster=verdict+lockLine+(list?'<input id="searchGuest" type="search" aria-label="Caută invitat" placeholder="Caută un nume" autocomplete="off"><div class="roster">'+list+'</div><p id="noGuest" hidden>Niciun nume găsit.</p>':'<p>Toți invitații au fost repartizați.</p>')
 const past=hat.seen.map((id,j)=>{
  const name=s.codes.find(c=>Number(c[0])===id)?.[1],h=hat.shown[j]
  return '<div class="row">'+esc(name)+' · '+(H[h]||'…')+(h!=null?'<button data-repeat="'+h+'" '+(hatLocked?'disabled':'')+'>Repetă</button>':'')+'</div>'
 }).reverse().join('')
 const tied=s.scores.filter(v=>v===Math.max(...s.scores)).length>1
 const finalBtn=finalLocked?'<button data-command="final" class="primary danger" disabled>'+wait(finalFrom,'Premierea se poate porni în # s')+'</button>':btn('final',tied?'Egalitate · pornește departajarea':'Închide Cupa și începe premierea','primary danger')
 let actions=''
 if(phase==='arrival'||phase==='closed')actions=toggle('doors','Intrarea invitaților',phase==='arrival',false,phase==='arrival'?'Deschisă · telefoanele pot alege un nume':'Închisă')+(phase==='arrival'?btn('ceremony','Pornește ceremonia Pălăriei','primary'):'<p class="hint">Deschide întâi intrarea. Ceremonia se pornește după ce sosesc invitații.</p>')
 if(phase==='hat')actions=roster+(hat.seen.length?toggle('games','Ceremonia Pălăriei',true,hatLocked,'Oprește-o ca să deschizi jocurile'):'')
 if(phase==='games'||phase==='pause'){
  if(live){
   if(game===4)actions=quizDone?btn('finish','Validează quizul și adaugă punctele','primary'):'<button class="primary" disabled>Validează quizul</button><p class="hint">Se activează după ultima întrebare.</p>'
   else actions=btn('finish','Validează punctajul și închide proba','primary')
   if([8,12,9].includes(game))actions+='<a class="entry" href="'+night.routes[game]+'">'+(game===9?'Bilete de mimă':'Pornește cronometrul')+'</a>'
   actions+='<details id="skipStep"><summary>Anulează proba</summary><p class="hint">Proba se închide fără punctele automate. Punctele manuale rămân.</p>'+btn('skip','Încheie fără scor automat','danger')+'</details>'
  }else{
   if(phase==='games'&&!e.done.includes(4)&&!midnightLive)actions+=btn('start','Pornește Quizul Caselor','primary')
   if(night.demo&&!e.midnight)actions+=btn('midnight','Pornește numărătoarea de Anul Nou',e.done.includes(4)?'primary':'')
   if(e.midnight)actions+=finalBtn
   actions+=toggle(phase==='games'?'pause':'resume','Pauză',phase==='pause',false,phase==='pause'?'Activă · telefoanele așteaptă':'Oprește jocurile pentru câteva minute')
   if(list)actions+='<details id="late"><summary>Invitați întârziați · '+remainingList.length+'</summary>'+roster+'</details>'
   if(!e.midnight)actions+='<details id="awards"><summary>Premiere fără numărătoare</summary><p class="hint">De obicei premierea vine după miezul nopții.</p>'+finalBtn+'</details>'
  }
 }
 if(phase==='games'&&!live){
  actions+='<details id="party"><summary>Surprize în sală</summary>'+
   (e.surprise?'<p>Surpriză activă</p>'+btn('stop','Oprește surpriza'):
   btn('frost','Înghețul umbrelor')+btn('rain','Ploaia de aur · 20 s')+btn('eclipse','Eclipsă · Lumos')+
   '<input id="directorMsg" maxlength="220" aria-label="Mesajul Directorului" placeholder="Mesaj pentru toată sala">'+btn('message','Trimite pe ecrane'))+'</details>'
 }
 if(e.tie){
  actions=(s.stage==='done'?btn('tieNext',s.survivors.length===1?'Validează +1 și începe premierea':'Următoarea întrebare de departajare','primary'):'<p>Departajare în curs…</p>')+btn('tieCancel','Revino în pauză')
 }
 if(warning)actions='<p class="now">Numărătoarea a început. La 23:59 apare pe tot ecranul tuturor invitaților. Ultima rundă poate începe înainte de 23:58:36.</p>'+actions
 else if(!night.demo&&!final&&!e.midnight)actions+='<p class="hint">Numărătoare automată la 23:45 · ora României</p>'
 if(phase==='hat'&&s.upcoming?.length)actions='<p>Se pregătesc · '+s.upcoming.map(esc).join(' · ')+'</p>'+actions
 if(!live&&s.undo&&['games','pause'].includes(phase)){
  const changes=s.undo.points.map((n,k)=>n?night.houses[k]+' '+(n>0?'+':'')+n:'').filter(Boolean).join(' · ')
  actions+='<details id="undoScore"><summary>Corectează ultimul punctaj manual</summary>'+btn('undo','Anulează · '+changes)+'</details>'
 }
 const order=[0,1,2,3].sort((a,b)=>s.scores[b]-s.scores[a])
 const scores=night.houses.map((h,k)=>'<b data-h="'+k+'"><i></i>'+h+' <strong>'+s.scores[k]+'</strong>'+(s.scores[order[0]]===s.scores[k]&&s.scores[k]?'<em>locul 1</em>':'')+'</b>').join('')
 const ledger=s.ledger.slice().reverse().map(v=>'<p>'+(v.step?night.names[v.step]:'Corecție')+' · '+(v.auto?'Validare':'Manual')+'<br>'+v.points.map((n,k)=>n?night.houses[k]+' '+(n>0?'+':'')+n:'').filter(Boolean).join(' · ')+'</p>').join('')
 const test=night.demo?'<p class="hint">Ești în repetiție. Invitații și replicile Pălăriei sunt cele reale, dar nimic din ce faci aici nu atinge seara reală.</p><a target="_blank" rel="noopener" href="/#repetitie='+s.demoKey+'">Deschide un telefon fictiv ↗</a><br>'+btn('demoReset','Reia repetiția de la zero')+btn('exit','Revino la seara reală'):'<p class="hint">Exersează toată seara cu invitații și replicile reale, fără să atingi scorurile reale.</p>'+btn('demo','Intră în repetiție')
 // Antetul, pașii serii și „ce urmează” stau deasupra blocului quizului.
 let top=$('#dirTop')
 if(!top){top=document.createElement('section');top.id='dirTop';$('main').insertBefore(top,$('#msg'))}
 const steps=['Porți','Pălăria','Jocuri','Anul Nou','Premiere']
 const at=final?4:e.midnight?3:['games','pause'].includes(phase)?2:phase==='hat'?1:0
 const [title,text]=nextStep(s,{e,phase,game,live,hat,remaining:remainingList.length,hatLocked,quizDone,midnightLive})
 top.innerHTML='<div class="directorHead"><h1>Director</h1><nav><a href="/muzica/">♫ Muzică</a><a id="tv" target="_blank" rel="opener" href="/tv/#proiectie">Deschide TV ↗</a></nav></div>'+
 '<ol class="steps">'+steps.map((n,i)=>'<li'+(i<at?' class="done"':i===at?' aria-current="step"':'')+'>'+n+'</li>').join('')+'</ol>'+
 '<div class="now"><small>Acum</small><h2>'+esc(title)+'</h2><p>'+esc(text)+'</p></div>'+
 '<div class="tally">'+s.count+' / '+s.codes.length+' conectați · '+s.assigned+' repartizați</div>'
 box.innerHTML='<div class="panel">'+actions+'<p id="dirStatus" role="status"'+(note?'':' hidden')+'>'+esc(note)+'</p></div>'+
 (['games','pause','final'].includes(phase)?'<h3 class="label">Cupa Caselor · în timp real</h3><div class="scores">'+scores+'</div>'+(live&&!e.tie&&game===4&&!quizDone?'<p class="hint">Punctele quizului apar după ultima întrebare.</p>':''):'')+
 (s.safe?'<details id="safe"><summary>Gringotts · '+s.safe.unlocked.filter(Boolean).length+' / 4 case'+(s.safe.order?.length?' · '+s.safe.order.map(h=>night.houses[h]).join(', '):'')+'</summary><a class="entry" href="/jocuri/gringotts/?preview">Vezi animația seifului</a><p>O cifră e pe medalion și una în Camera Secretelor de pe hartă. Ascunde celelalte două în bar.</p><details id="showSafe"><summary>Arată codul '+(night.demo?'de repetiție':'serii')+'</summary><strong style="font:32px Georgia;letter-spacing:.25em">'+esc(s.safe.code)+'</strong><p>În decor · '+esc(s.safe.engraving)+' · Hartă · '+esc(s.safe.mapDigit)+'</p><p>De ascuns în bar · '+esc(s.safe.code.replace(s.safe.engraving,'').replace(s.safe.mapDigit,'').split('').sort().join(' · '))+'</p></details>'+night.houses.map((name,i)=>{const k=(s.safe.order||[]).indexOf(i);return '<p>'+name+(s.safe.unlocked[i]?' · ✓ locul '+(k+1)+' · +'+([150,120,90,60][k]??150)+' puncte':' · Seif închis')+'</p>'}).join('')+'</details>':'')+
 (!final?'<details id="addGuest"><summary>Adaugă un invitat neanunțat</summary><p class="hint">Apare imediat în lista de pe telefoane și în lista Pălăriei. Casa se alege automat, ca să rămână echilibrate.</p><input id="newGuest" maxlength="40" autocomplete="off" aria-label="Numele invitatului" placeholder="Numele complet">'+btn('guestAdd','Adaugă invitatul')+'</details>':'')+
 (past?'<details id="announced"><summary>Repartizați · '+hat.seen.length+'</summary>'+past+'</details>':'')+
 (!night.demo&&s.photos?.some(Boolean)?'<details id="housePhotos"><summary>Fotografii oficiale</summary>'+s.photos.map((yes,h)=>yes?'<p>'+H[h]+' · +30</p><button data-photo="'+h+'">Descarcă fotografia</button>'+(!final&&!live?'<button data-remove="'+h+'">Șterge poza și retrage 30 p.</button>':''):'').join('')+'</details>':'')+
 (phase==='games'&&!live?'<details id="manual"><summary>Punctaj manual și corecții</summary><p>Quizul, seiful, vrăjile, duelurile, albumul și bila aurie se calculează automat.</p><p>Introdu o singură dată totalul casei la probă. Punctele intră integral în Cupă.</p><select aria-label="Proba" id="stepScore">'+[2,3,5,6,7,9,0].map(k=>'<option value="'+k+'">'+(k?night.names[k]:'Corecție liberă')+'</option>').join('')+'</select><select aria-label="Casa" id="team">'+night.houses.map((h,k)=>'<option value="'+k+'">'+h+'</option>').join('')+'</select><input id="delta" type="number" placeholder="Scor sau corecție">'+btn('adjust','Aplică punctajul')+'</details>':'')+
 '<details id="extras"><summary>Mai multe opțiuni</summary><details id="history"><summary>Ultimele scoruri</summary>'+(ledger||'<p>Încă nimic.</p>')+'</details><details id="people"><summary>Prezență și telefoane</summary>'+s.codes.map(([id,n,on])=>'<div class="row">'+esc(n)+(on?(!live&&!final?'<button onclick="release('+id+')">Deblochează</button>':' ✓'):' · neconectat')+'</div>').join('')+'</details>'+
 (!night.demo?'<a href="/capsula/">Expeditorul capsulei</a> · <a href="/director/portrete/">Portrete aprobate</a>':'')+'<div class="panel practice">'+test+'</div></details>'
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
  const target=ev.target.closest('button')
  if(!target||target.disabled)return
  if(target.dataset.photo!=null||target.dataset.remove!=null){
   const remove=target.dataset.remove!=null,h=Number(target.dataset.remove??target.dataset.photo)
   if(remove&&!confirm('Ștergi fotografia casei '+H[h]+' și retragi cele 30 de puncte?'))return
   const data=new FormData()
   for(const [k,v] of Object.entries({admin,rev:e.rev,house:h,op:remove?'houseRemove':'houseDownload'}))data.append(k,v)
   target.disabled=true
   try{
    const r=await fetch('https://hopwarts-api.vladionut192.workers.dev/cards',{method:'POST',body:data})
    if(!r.ok)throw Error((await r.json()).error)
    if(!remove){
     const a=document.createElement('a');a.href=URL.createObjectURL(await r.blob());a.download=H[h]+'.jpg';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
    }
   }catch(err){setNote(err.message)}finally{target.disabled=false}
   return
  }
  if(target.dataset.person!=null){
   if(search)search.value=''
   return announceOne(Number(target.dataset.person),hat,target.textContent)
  }
  if(target.dataset.repeat!=null){
   try{say(await readyVoice(),Number(target.dataset.repeat),0)}catch{setNote('Nu pot reda vocea pe acest dispozitiv.')}
   return
  }
  const action=target.dataset.command
  if(!action)return
  if(busy)return setNote('Se salvează comanda anterioară…')
  if(action==='demo'||action==='exit'){
   if(action==='demo')sessionStorage.testNight='host'
   else sessionStorage.removeItem('testNight')
   location.reload();return
  }
  const fields={action,rev:e.rev}
  let prompt=target.textContent+'?'
  if(action==='undo')fields.at=s.undo.at
  if(action==='guestAdd'){
   fields.name=$('#newGuest').value.trim()
   if(fields.name.length<2)return setNote('Scrie numele invitatului.')
   prompt='Adaugi „'+fields.name+'” în lista invitaților?'
  }
  if(['rain','eclipse','message','frost','stop'].includes(action)){
   fields.action='surprise';fields.kind=action
   if(action==='message'){
    fields.text=$('#directorMsg').value.trim()
    if(!fields.text)return setNote('Scrie un mesaj.')
    prompt='Trimiți tuturor participanților „'+fields.text+'”?'
   }
  }
  if(action==='start'){fields.step=4;prompt='Pornești Quizul Caselor pentru toată sala? Jocurile libere se opresc până îl validezi.'}
  if(action==='adjust'){
   fields.house=Number($('#team').value);fields.delta=Number($('#delta').value)
   if(!Number.isInteger(fields.delta)||!fields.delta||Math.abs(fields.delta)>1000)return setNote('Introdu un număr întreg între −1000 și 1000, diferit de zero.')
   prompt=night.houses[fields.house]+' · '+(fields.delta>0?'+':'')+fields.delta+' puncte?'
  }
  if(action==='adjust'&&Number($('#stepScore').value)){
   if(fields.delta<1||fields.delta>150)return setNote('Scorul trebuie să fie între 1 și 150.')
   fields.action='physical';fields.step=Number($('#stepScore').value);fields.raw=fields.delta
   prompt=night.names[fields.step]+' · '+H[fields.house]+' · '+fields.raw+' puncte în Cupă?'
  }
  if(action==='skip')prompt='Închizi definitiv proba fără a prelua rezultatul automat? Punctele manuale rămân.'
  if(action==='midnight')prompt='Pornești numărătoarea? La repetiție durează 12 secunde. În seara de Revelion pornește automat la 23:45.'
  if(action==='final')prompt='Cheamă invitații în Pașaport. Închizi punctajul? Dacă e egalitate pe primul loc, începe imediat departajarea în Pașaport. Altfel începe premierea.'
  if(action==='ceremony')prompt='Pornești ceremonia Pălăriei? Telefoanele invitaților vor aștepta casa.'
  if(action==='games')prompt='Închei ceremonia și deschizi jocurile? Doar quizul va aștepta startul tău.'
  if(action==='finish')prompt=game===4?'Validezi quizul? Punctele intră în Cupă și jocurile libere se redeschid.':'Validezi punctajul și închei proba „'+night.names[game]+'”?'
  if(!['doors','pause','resume'].includes(action)&&!confirm(prompt))return
  busy=true
  target.classList.add('saving')
  box.querySelectorAll('[data-command]').forEach(b=>b.disabled=true)
  setNote('Se salvează…',true)
  try{
   await api(['demoReset','guestAdd'].includes(action)?action:'control',fields)
   if(action==='adjust'&&$('#delta'))$('#delta').value=''
   if(action==='message'&&$('#directorMsg'))$('#directorMsg').value=''
   if(action==='demoReset')return location.reload()
   if(action==='guestAdd'){$('#newGuest').value='';setNote(fields.name+' a fost adăugat. Își poate alege numele pe telefon.')}
   else setNote('Salvat ✓')
  }catch(err){setNote(err.message)}
  finally{busy=false;panelKey='';await refresh()}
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
 $('#dock').hidden=!!admin||waiting||quiz
 $('main>footer').hidden=!admin&&quiz
 if(waiting){
  if(!$('#waiting iframe'))$('#waiting').innerHTML='<p role="status"></p><iframe title="Cupa și probele" src="/clasament/?asteptare"></iframe>'
  const note='Bun venit, '+s.label+'! '+(e.phase==='hat'?'Privește Pălăria pe televizor. Casa ta va apărea aici.':e.phase==='arrival'?'După ceremonie, casa ta va apărea aici.':'Cere gazdei să te repartizeze.')
  if($('#waiting p').textContent!==note)$('#waiting p').textContent=note
  if(!$('#notMe')){
   const b=document.createElement('button');b.id='notMe';b.className='quiet'
   $('#waiting p').after(b)
   b.onclick=async()=>{
    if(!confirm('Nu ești '+state.label+'? Eliberezi acest nume și îl alegi pe al tău.'))return
    b.disabled=true
    try{
     await api('leave')
     storePlayer.removeItem(playerField);token='';listing=false;last=''
     $('#waiting').replaceChildren()
    }catch(err){b.disabled=false;alert(err.message)}
   }
  }
  const other='Nu ești '+s.label+'? Schimbă numele'
  if($('#notMe').textContent!==other)$('#notMe').textContent=other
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
   el.id='unveil';el.innerHTML='<img class="welcomeMedal" alt="" src="/palaria/crest/'+'GSRH'[i]+'.webp"><h1>'+s.house+'!</h1><p>Bun venit în casa ta, '+esc(s.label)+'!</p><button class="entry">Creează-ți portretul magic</button><button class="quiet">Mai târziu</button>'
   el.onclick=ev=>{if(ev.target.tagName==='BUTTON'){el.remove();if(ev.target.classList.contains('entry')){document.querySelector('[data-tab=pass]').click();$('#passport').scrollIntoView()}}}
   document.body.append(el);magic.burst(el.querySelector('.welcomeMedal'),i);localStorage[k]='1'
  }
  if(s.stage!=='lobby')$('#unveil')?.remove()
  const enabled=e.midnight&&s.now>=e.midnight
  document.getElementById('musicLink').hidden=!['games','pause'].includes(e.phase)
  document.getElementById('duelLink').hidden=e.phase!=='games'
  $('#capsuleLink').hidden=!enabled||!!night.demo
  const key=[e.phase,e.current,!!enabled].join('/')
  $('#alert').hidden=quiz||s.stage!=='lobby'
  if(key!==noticeKey){
   noticeKey=key
   $('#alert').innerHTML=enabled&&!night.demo&&!night.games.includes(e.current)&&!['pause','final'].includes(e.phase)?'<a href="/capsula/">Scrie-ți pentru 2027 →</a>':e.phase==='pause'?'Pauză · revenim în curând':e.phase==='final'?'<a href="/clasament/">Vezi clasamentul final →</a>':''
  }
  night.update(e,s.now,s.scores)
 }
 return false
}
