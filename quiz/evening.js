window.evening=(()=>{
 const by=id=>document.getElementById(id)
 const root=by('evening')
 const route=[
 ['Porțile Hopwarts','Pregătește-ți portretul sau descoperă harta serii.'],
 ['Repartizarea pe case','Privește ecranul din sală. Casa ta va apărea în pașaport.'],
 ['Free Dobby','Țintește cercul cu șosetele rulate.','/clasament/'],
 ['Pin the Nose','Ascultă îndrumările casei tale.','/clasament/'],
 ['Quizul Caselor','Rămâi pe pagina aceasta pentru prima întrebare.'],
 ['Poțiunea Polisucc','Citește expresiile adversarilor.','/clasament/'],
 ['Wingardium Leviosa','Ține pana în aer.','/clasament/'],
 ['Rufe fermecate','Adună perechile de șosete.','/clasament/'],
 ['Jaful secolului','Caută cele patru cifre în bar și află ordinea care deschide seiful casei.','/gringotts/'],
 ['Boggart','Trage un bilet și mimează.','/boggart/'],
 ['Miezul nopții','La mulți ani, Hopwarts!'],
 ['Scrisoare către viitor','Deschide capsula timpului.','/capsula/'],
 ['Atelierul de vrăji','Învață 12 vrăji în ritmul tău. Fiecare simbol reușit aduce un punct casei tale.','/vraji/']]
 const missions=[
 'Convinge trei oameni să ți se adreseze cu „Domnule Profesor” sau „Doamnă Profesoară”.',
 'Află câte o tradiție de Revelion de la doi invitați din case diferite.',
 'Strecoară cuvântul „mandragoră” în trei conversații.',
 'Inventează împreună cu altcineva o vrajă pentru găsirea cheilor.',
 'Găsește pe cineva cu aceeași lună de naștere ca tine.',
 'Convinge un rival să inventeze un motto pentru casa ta.',
 'Învață un pas de dans de la cineva pe care tocmai l-ai cunoscut.',
 'Fă un toast în care să apară un dragon, o bufniță și Galațiul.',
 'Organizează o fotografie cu toate cele patru case, cu acordul tuturor.',
 'Găsește două persoane cu același animal preferat.',
 'Convinge trei colegi să salute simultan cu o reverență.',
 'Află ce superputere ar alege trei invitați.',
 'Compune un refren de două versuri pentru casa ta.',
 'Oferă un compliment sincer unui membru din fiecare casă.',
 'Învață să spui „La mulți ani” în două limbi noi.',
 'Convinge un grup să mimeze o fotografie mișcătoare.',
 'Găsește pe cineva care îți poate spune o glumă cu un vrăjitor.',
 'Inventează un nume de poțiune pornind de la melodia care se aude.',
 'Fă cunoștință cu doi invitați și prezintă-i unul altuia.',
 'Descoperă cine a călătorit cel mai mult ca să ajungă aici.'
 ]
 const objects=['o bufniță răgușită','un pahar fermecat','o șosetă pierdută','un bilet de tren','o baghetă ruptă','un castel plutitor','un dragon somnoros','o mătură de curse','o hartă invizibilă','un ceas care merge invers']
 for(const object of objects)missions.push(
  'Mimează '+object+' până când cineva ghicește.',
  'Compune alături de cineva o poveste de trei propoziții despre '+object+'.',
  'Desenează pe un șervețel '+object+' și roagă un coleg să-i dea un nume.',
  'Găsește pe cineva care să inventeze un slogan publicitar pentru '+object+'.',
  'Întreabă doi invitați ce ar face dacă ar primi în dar '+object+'.')
 let user,tab='pass',map,lastSeen=0,stampKey='',missionIndex=0,resetKey='',loading=false
 root.innerHTML=`
 <div id="tabs"><button data-tab="pass">Pașaport</button><button data-tab="map">Hartă</button><button data-tab="post">Owl Post</button></div>
 <div role="status" id="eventMsg"></div>
 <div id="passPane"><div class="socialLinks"><a href="/album/">✦ Albumul meu</a><a href="/muzica/" id="musicLink" hidden>♫ Muzică</a><a id="duelLink" hidden href="/duel/">⚔ Duel</a></div><p id="moment"></p><div id="mission"><small>Misiune secretă</small><details><summary>Privește doar tu</summary><p id="task" aria-live="polite"></p><button id="complete">Am reușit</button><button id="changeTask">Altă misiune</button><p>Doar pentru distracție. Fără dovezi sau puncte.</p></details></div></div>
 <div id="mapPane" hidden><h2>Harta Ștrengarilor</h2><p>După ceremonie poți alege orice probă. Gazda dă startul quizului.</p><div id="route"></div><button hidden id="restart">Reia harta de la intrare</button></div>
 <div id="postPane" hidden><div class="postForm">
 <h2><img src="/assets/owl.webp" alt="">Owl Post</h2>
 <label>Către<select id="recipient" aria-label="Destinatar"></select></label>
 <textarea id="letter" rows="4" maxlength="240" placeholder="O urare sau un gând bun…" aria-label="Mesaj"></textarea>
 <label><input id="postSigned" type="checkbox" checked> Semnează cu numele meu</label>
 <p>Fără semnătură, numele e ascuns destinatarului. Nu trimite date sensibile.</p>
 <button class="gold" id="sendOwl">Trimite bufnița</button><p role="status" id="postMsg"></p></div>
 <button id="refreshBox">Verifică poșta</button><div id="inbox"></div></div>
`
 function warn(e){by('eventMsg').textContent=e.message}
 function switchTo(name){
  tab=name
  if(!admin&&location.hash!=='#tab='+name)history.replaceState(null,'','#tab='+name)
  for(const button of document.querySelectorAll('#dock [data-page]')){
   if(button.dataset.page===name)button.setAttribute('aria-current','page')
   else button.removeAttribute('aria-current')
  }
  for(const btn of root.querySelectorAll('[data-tab]')){
   btn.setAttribute('aria-selected',String(name===btn.dataset.tab))
   by(btn.dataset.tab+'Pane').hidden=name!==btn.dataset.tab
  }
  by('passport').hidden=!!admin||tab!=='pass'||root.hidden
  if(name==='post'){by('owlNotice')?.remove();inbox()}
  if(name==='map')sync()
 }
 for(const btn of root.querySelectorAll('[data-tab]'))btn.onclick=()=>switchTo(btn.dataset.tab)
 let scoresAt=0,scores=[]
 function task(){
  by('task').textContent=missions[missionIndex]
  const finished=localStorage[stampKey+'done']==='1'
  by('complete').textContent=finished?'Misiune îndeplinită':'Am reușit'
  by('changeTask').hidden=finished
  by('complete').disabled=finished
 }
 by('changeTask').onclick=()=>{missionIndex=(missionIndex+1)%missions.length;localStorage[stampKey]=missionIndex;task()
  if(!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
   by('task').animate?.([{opacity:0,transform:'translateX(-8px)'},{opacity:1,transform:'none'}],{duration:270,easing:'ease-out'})
 }
 by('complete').onclick=()=>{by('mission').classList.add('stamped');localStorage[stampKey+'done']='1';task()}
 function renderMap(v){

  by('moment').hidden=true
  drawTrail(v,route)
 }
 let notified=0
 function mailCount(n){
  const post=document.querySelector('#dock [data-page=post]')
  if(n)post.dataset.unread=n
  else delete post.dataset.unread
  post.setAttribute('aria-label',n?'Poștă · mesaje necitite '+n:'Poștă')
  if(!n||tab==='post')by('owlNotice')?.remove()
  else if(n>notified&&!document.hidden&&!root.hidden&&!by('unveil')&&!by('celebrate')?.matches(':not([hidden])')){
   by('owlNotice')?.remove()
   const notice=document.createElement('button')
   notice.id='owlNotice'
   notice.innerHTML='<img alt="" src="/assets/owl.webp"><div>'+(n===1?'Ai primit o scrisoare!':'Ai '+n+' scrisori necitite')+'<span>Deschide poșta →</span></div>'
   notice.onclick=()=>{notice.remove();jump('post')}
   document.body.append(notice)
   setTimeout(()=>notice.remove(),6000)
  }
  if(!n||tab==='post'||by('owlNotice'))notified=n
 }
 async function sync(){
  if(loading||root.hidden||document.hidden)return
  loading=true
  try{
   const after=lastSeen
   const v=await api('map',{after})
   if(!admin&&user&&Date.now()-scoresAt>7000){
    scoresAt=Date.now()
    window.cupaScores().then(data=>{
     const index=H.indexOf(user.house)
     if(!root.hidden&&data.scores[index]>scores[index])magic.burst(document.querySelector('.welcome .houseBanner'),index)
     scores=data.scores
     task()
    }).catch(()=>{})
   }
   if(root.hidden)return
   if(!map||map.current!==v.current||map.phase!==v.phase||String(map.opened)!==String(v.opened)||String(map.done)!==String(v.done))renderMap(v)
   map=v
   by('eventMsg').textContent=''
   if(after!==lastSeen)return
   mailCount(v.unread||0)
   if(tab==='post'&&v.unread)await inbox()
  }catch(e){warn(e)}finally{loading=false}
 }
 async function advance(step,restart=false){
  if(!admin||!map||!confirm(restart?'Resetezi doar harta?':'Deschizi „'+route[step][0]+'” pentru toată sala?'))return
  try{await api('mapSet',{step,rev:map.rev,restart});await sync()}catch(e){warn(e)}
 }
 by('route').onclick=e=>{if(e.target.dataset.step!=null)advance(Number(e.target.dataset.step))}
 by('restart').onclick=()=>advance(0,true)
 let reading=false
 async function inbox(){
  if(reading||admin)return
  reading=true
  try{
   const v=await api('owlInbox')
   if(tab!=='post'||root.hidden)return
   const dest=by('recipient'),selected=dest.value
   dest.replaceChildren(new Option(v.people.length?'Alege un invitat':'Încă nu sunt colegi conectați',''))
   for(const [id,name] of v.people.sort((a,b)=>a[1].localeCompare(b[1],'ro')))dest.add(new Option(name,id))
   dest.value=selected
   by('inbox').replaceChildren()
   if(!v.letters.length)by('inbox').textContent='Nu ai primit încă nicio scrisoare.'
   for(const m of v.letters){
    const box=document.createElement('article')
    box.innerHTML='<small></small><p></p><button>Șterge</button><button>Blochează expeditorul</button>'
    box.querySelector('small').textContent=m.from+' · '+new Date(m.sent).toLocaleTimeString('ro',{hour:'2-digit',minute:'2-digit'})
    box.querySelector('p').textContent=m.body
    box.querySelectorAll('button').forEach((btn,i)=>btn.onclick=async()=>{
     if(!confirm(i?'Blochezi expeditorul și ștergi mesajul?':'Ștergi mesajul?'))return
     try{await api(i?'owlBlock':'owlDelete',{id:m.id});box.remove()}catch(e){warn(e)}
    })
    by('inbox').append(box)
   }
   mailCount(0)
   if(v.letters.length)lastSeen=Number(localStorage[stampKey+'read']=v.letters[0].sent)
  }catch(e){warn(e)}finally{reading=false}
 }
 by('refreshBox').onclick=inbox
 by('sendOwl').onclick=async()=>{
  const to=by('recipient').value,body=by('letter').value.trim(),signed=by('postSigned').checked
  if(!to||!body){by('postMsg').textContent='Alege destinatarul și scrie un mesaj.';return}
  by('sendOwl').disabled=true
  try{await api('owlSend',{to:Number(to),body,signed});by('postMsg').textContent='Bufnița a livrat mesajul.';by('letter').value=''}
  catch(e){by('postMsg').textContent=e.message}
  finally{by('sendOwl').disabled=false}
 }
 setInterval(sync,8000)
 window.eveningHide=()=>{by('owlNotice')?.remove();root.hidden=true;by('passport').hidden=true}
 return s=>{
  user=s
  const allowed=s.stage==='lobby'||s.stage==='done'
  if(!allowed){window.eveningHide();return}
  const key=s.id+'-'+(admin?'host':s.label)
  if(key!==resetKey){
   by('mission').classList.remove('stamped');resetKey=key;notified=0;map=null
   const target=params.get('tab')
   tab=admin?'map':['pass','map','post'].includes(target)?target:'pass'
   params.delete('tab')
   stampKey='party-'+s.id+'-'+(storePlayer.cardNumber||s.label)
   lastSeen=Number(localStorage[stampKey+'read']||0)
   missionIndex=Number(localStorage[stampKey]??((Number(storePlayer.cardNumber)||1)*17%missions.length))
   by('letter').value='';by('inbox').replaceChildren();by('postMsg').textContent=''
  }
  const wasHidden=root.hidden
  root.hidden=false
  by('tabs').hidden=!!admin
  by('restart').hidden=!admin
  if(!admin){
   task()
  }
  if(wasHidden||!map){switchTo(tab);sync()}
 }
})()
