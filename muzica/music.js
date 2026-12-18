;(()=>{
const $=id=>document.getElementById(id)
const admin=sessionStorage.hostKey||'',token=admin?'':night.player()
const labels={all:'Toate',pending:'Propuse',accepted:'Acceptate',played:'Difuzate',rejected:'Respinse'}
let songs=[],filter=admin?'pending':'all',busy=false,until=0,last='',ready=false
function element(tag,text,cls){
 const node=document.createElement(tag)
 node.textContent=text
 if(cls)node.className=cls
 return node
}
function button(text,click,cls){
 const b=element('button',text,cls)
 b.onclick=click
 return b
}
function link(text,url){
 const a=element('a',text+' ↗')
 a.href=url;a.target='_blank';a.rel='noopener noreferrer'
 return a
}
function edit(song,status){
 let title=song.title
 if(!title&&status==='accepted'){
  title=prompt('Ce artist și ce piesă ai găsit la acest link?')?.trim()
  if(!title)return
 }
 run('Moderate',{id:song.id,previous:song.status,status,title})
}
function draw(){
 const filters=$('filters'),list=$('tracks')
 filters.replaceChildren();list.replaceChildren()
 for(const key of (admin?['pending','accepted','played','rejected']:['all','accepted','played'])){
  const count=songs.filter(x=>key==='all'||x.status===key).length
  const b=button(labels[key]+' · '+count,()=>{filter=key;draw()})
  b.setAttribute('aria-pressed',String(filter===key));filters.append(b)
 }
 for(const s of songs){
  if(filter!=='all'&&s.status!==filter)continue
  const row=element('article',''),info=element('section','')
  row.append(element('div','','disc'),info)
  info.append(element('b',s.title||'Piesă de pe '+s.source),element('p',s.by+' · '+night.houses[s.house]))
  if(admin){
   info.append(element('p','♥ '+s.votes+' voturi'))
   if(s.link)info.append(link(s.source,s.link))
   else info.append(link('Caută pe YouTube','https://www.youtube.com/results?search_query='+encodeURIComponent(s.title)),' · ',link('Spotify','https://open.spotify.com/search/'+encodeURIComponent(s.title)))
   const actions=element('div','','controls')
   if(['pending','rejected'].includes(s.status))actions.append(button('Acceptă',()=>edit(s,'accepted'),'approve'))
   if(s.status==='accepted')actions.append(button('Se aude acum',()=>edit(s,'played'),'approve'))
   if(['pending','accepted'].includes(s.status))actions.append(button('Respinge',()=>edit(s,'rejected')))
   info.append(actions)
  }else{
   info.append(element('p',({accepted:'Pe lista serii',pending:'În așteptare',played:'Difuzată'})[s.status]))
   const vote=button((s.liked?'♥ ':'♡ ')+s.votes,()=>run('Vote',{id:s.id,like:!s.liked}),'vote'+(s.liked?' liked':''))
   vote.setAttribute('aria-pressed',String(s.liked))
   vote.setAttribute('aria-label',(s.liked?'Retrage votul':'Votează')+' · '+(s.title||s.source)+' · '+s.votes)
   vote.disabled=s.status==='played'
   row.append(vote)
  }
  list.append(row)
 }
 if(!list.children.length)list.append(element('p',filter==='all'?'Tu alegi prima piesă!':'Încă nu sunt piese aici.'))
}
function timer(){
 const left=Math.max(0,Math.ceil((until-Date.now())/1000))
 $('send').disabled=!!left||busy
 $('limit').textContent=left?'Mai poți propune o piesă în '+Math.floor(left/60)+':'+String(left%60).padStart(2,'0')+'. Între timp, votează!':'O propunere la 15 minute. Organizatorii aleg ce se aude.'
}
async function run(action,fields={}){
 if(busy){
  if(action!=='List')$('msg').textContent='Lista se actualizează. Încearcă din nou.'
  return
 }
 busy=true
 try{
  const v=await night.ask('music'+action,{admin,token,...fields})
  $('guide').hidden=!v.host;$('suggestion').hidden=v.host
  until=Date.now()+v.next-v.now
  const key=JSON.stringify(v.tracks)
  if(last!==key){songs=v.tracks;last=key;draw()}
  if(!ready||action!=='List'||$('msg').textContent.startsWith('Lista se actualizează'))$('msg').textContent=''
  ready=true
  if(action==='Suggest'){
   $('suggestion').reset();$('search').hidden=true
   filter='all';draw();$('msg').textContent='Piesa a ajuns la organizatori.'
  }
  if(action==='Moderate')$('msg').textContent=fields.status==='played'?'Piesă marcată ca difuzată.':fields.status==='accepted'?'Piesă acceptată.':'Piesă respinsă.'
 }catch(err){$('msg').textContent=err.message;ready=false}
 finally{busy=false;timer()}
}
$('title').oninput=()=>{
 const q=encodeURIComponent($('title').value.trim())
 $('search').hidden=!q
 $('yt').href='https://www.youtube.com/results?search_query='+q
 $('sp').href='https://open.spotify.com/search/'+q
}
$('suggestion').onsubmit=e=>{
 e.preventDefault()
 let title=$('title').value.trim(),link=$('link').value.trim()
 if(!link&&/^https?:\/\//i.test(title)){link=title;title=''}
 run('Suggest',{title,link})
}
run('List')
setInterval(timer,1000)
setInterval(()=>{if(!document.hidden)run('List')},10000)
document.addEventListener('visibilitychange',()=>{if(!document.hidden)run('List')})
})()
