window.evening=(()=>{
 const by=id=>document.getElementById(id)
 const root=by('evening')
 let user,tab='pass',map,lastSeen=0,stampKey='',resetKey='',loading=false
 root.innerHTML=`
 <div id="tabs"><button data-tab="pass">Pașaport</button><button data-tab="map">Hartă</button><button data-tab="post">Owl Post</button></div>
 <div role="status" id="eventMsg"></div>
 <div id="passPane"><div class="socialLinks"><a href="/album/">✦ Album</a><a href="/muzica/" id="musicLink" hidden>♫ Muzică</a><a id="duelLink" hidden href="/jocuri/duel/">⚔ Duel</a></div></div>
 <div id="mapPane" hidden></div>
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
  if(name==='map'&&!by('mapPane').firstElementChild)mountBarMap(by('mapPane'),stampKey)
 }
 for(const btn of root.querySelectorAll('[data-tab]'))btn.onclick=()=>switchTo(btn.dataset.tab)
 let scoresAt=0,scores=[]
 let notified=0
 function mailCount(n){
  const post=document.querySelector('#dock [data-page=post]')
  sessionStorage.hopUnread=String(n)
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
   document.body.append(notice);window.charm?.('mail')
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
     if(!root.hidden&&data.scores[index]>scores[index]){window.charm?.('win');magic.burst(document.querySelector('.welcome .houseBanner'),index)}
     scores=data.scores
    }).catch(()=>{})
   }
   if(root.hidden)return
   map=v
   by('eventMsg').textContent=''
   if(after!==lastSeen)return
   mailCount(v.unread||0)
   if(tab==='post'&&v.unread)await inbox()
  }catch(e){warn(e)}finally{loading=false}
 }
 let reading=false
 async function saveLetter(m){
  const c=document.createElement('canvas');c.width=1080;c.height=1350
  const g=c.getContext('2d'),img=new Image()
  img.src='/assets/pergament.webp'
  g.fillStyle='#f6d79d';g.fillRect(0,0,c.width,c.height)
  try{await img.decode();g.drawImage(img,0,0,c.width,c.height)}catch{}
  g.fillStyle=['#802023','#124534','#253d68','#795216','#543423'][m.house??4]
  g.strokeStyle=g.fillStyle;g.lineWidth=4;g.strokeRect(90,95,900,1160)
  g.textAlign='center';g.font='72px Caslon,Georgia';g.fillText('✦  Owl Post  ✦',540,235)
  g.font='42px Georgia';g.fillText(m.from,540,1140,800)
  g.font='30px Georgia';g.fillText('Hopwarts  ✦  Revelion 2027',540,1210)
  g.font='36px Georgia'
  const lines=[]
  let line=''
  for(const word of m.body.trim().split(/\s+/)){
   if(line&&g.measureText(line+' '+word).width>780){lines.push(line);line=''}
   if(line)line+=' '
   for(const char of word){
    if(g.measureText(line+char).width>780){lines.push(line);line=''}
    line+=char
   }
  }
  lines.push(line)
  lines.forEach((v,i)=>g.fillText(v,660+(i-(lines.length-1)/2)*45,790))
  const a=document.createElement('a');a.download='Scrisoare-Hopwarts.png';a.href=c.toDataURL();a.click()
 }
 async function inbox(){
  if(reading||admin)return
  reading=true
  try{
   const v=await api('owlInbox')
   if(tab!=='post'||root.hidden)return
   const dest=by('recipient'),selected=dest.value||sessionStorage[stampKey+'recipient']||''
   dest.replaceChildren(new Option(v.people.length?'Alege un invitat':'Încă nu sunt colegi conectați',''))
   for(const [id,name] of v.people.sort((a,b)=>a[1].localeCompare(b[1],'ro')))dest.add(new Option(name,id))
   dest.value=selected
   const opened=new Set([...by('inbox').querySelectorAll('details[open]')].map(n=>n.dataset.id))
   by('inbox').replaceChildren()
   if(!v.letters.length)by('inbox').textContent='Nu ai primit încă nicio scrisoare.'
   for(const m of v.letters){
    const box=document.createElement('article')
    const h=m.house??4;box.dataset.tone=h
    box.style.setProperty('--wax',['#861e2c','#105441','#203e7d','#98600c','#654129'][h])
    box.innerHTML='<details><summary><i></i><span></span></summary><div><p></p><button class="reply">Răspunde</button><button class="saveLetter">Salvează</button><br><button class="remove">Șterge</button><button class="remove">Blochează expeditorul</button></div></details>'
    const fold=box.querySelector('details'),reply=box.querySelector('.reply')
    fold.dataset.id=m.id
    fold.open=opened.has(m.id)
    fold.ontoggle=()=>{if(fold.open)window.charm?.('page')}
    box.querySelector('i').textContent=['G','S','R','H','✦'][h]
    box.querySelector('span').textContent=m.from+' · '+new Date(m.sent).toLocaleTimeString('ro',{hour:'2-digit',minute:'2-digit'})
    box.querySelector('p').textContent=m.body
    reply.hidden=m.sender==null
    reply.onclick=()=>{dest.value=String(m.sender);saveDraft();by('letter').focus();dest.scrollIntoView({block:'center'})}
    box.querySelector('.saveLetter').onclick=()=>saveLetter(m)
    box.querySelectorAll('.remove').forEach((btn,i)=>btn.onclick=async()=>{
     if(!confirm(i?'Blochezi expeditorul și ștergi mesajul?':'Ștergi mesajul?'))return
     try{await api(i?'owlBlock':'owlDelete',{id:m.id});box.remove()}catch(e){warn(e)}
    })
    by('inbox').append(box)
   }
   mailCount(0)
   if(v.letters.length)lastSeen=Number(localStorage[stampKey+'read']=v.letters[0].sent)
  }catch(e){warn(e)}finally{reading=false}
 }
 function saveDraft(){
  sessionStorage[stampKey+'draft']=by('letter').value
  sessionStorage[stampKey+'recipient']=by('recipient').value
  sessionStorage[stampKey+'signed']=String(by('postSigned').checked)
 }
 by('letter').oninput=by('recipient').onchange=by('postSigned').onchange=saveDraft
 by('refreshBox').onclick=inbox
 by('sendOwl').onclick=async()=>{
  const to=by('recipient').value,body=by('letter').value.trim(),signed=by('postSigned').checked
  if(!to||!body){by('postMsg').textContent='Alege destinatarul și scrie un mesaj.';return}
  by('sendOwl').disabled=true
  try{await api('owlSend',{to:Number(to),body,signed});window.hopEffect?.('flight');by('postMsg').textContent='Bufnița a livrat mesajul.';by('letter').value='';sessionStorage.removeItem(stampKey+'draft');window.charm?.('mail')}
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
resetKey=key;notified=0;map=null
   const target=params.get('tab')
   tab=admin?'map':['pass','map','post'].includes(target)?target:'pass'
   params.delete('tab')
   stampKey='party-'+s.id+'-'+(storePlayer.cardNumber||s.label)
   lastSeen=Number(localStorage[stampKey+'read']||0)
   by('recipient').replaceChildren();by('postSigned').checked=sessionStorage[stampKey+'signed']!=='false';by('mapPane').replaceChildren();by('letter').value=sessionStorage[stampKey+'draft']||'';by('inbox').replaceChildren();by('postMsg').textContent=''
  }
  const wasHidden=root.hidden
  root.hidden=false
  by('tabs').hidden=!!admin
  if(wasHidden||!map){switchTo(tab);sync()}
 }
})()
