const $=id=>document.getElementById(id),admin=sessionStorage.hostKey
let urls=[],generation=0,working=false
async function api(op,id){
 const form=new FormData()
 form.set('admin',admin);form.set('op',op)
 if(id)form.set('id',id)
 const res=await fetch('https://hopwarts-quiz-2027.vladionutz.chatgpt.site/cards',{method:'POST',body:form,signal:AbortSignal.timeout(45000)})
 if(op==='download'&&res.status===404)return null
 if(!res.ok)throw Error(res.status===403?'Deschide această pagină din panoul organizatorului.':'Verifică internetul și reîncearcă.')
 return op==='download'?res.blob():res.json()
}
function save(blob,name){
 const link=document.createElement('a')
 link.href=URL.createObjectURL(blob);link.download=name;link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),60000)
}
const filename=item=>'Hopwarts-'+item.number+'-'+item.at.replace(/[^0-9]/g,'')+'.png'
async function pool(items,run){
 const queue=items.slice()
 await Promise.all(Array.from({length:3},async()=>{while(queue.length)await run(queue.shift())}))
}
async function load(){
 if(!admin){$('msg').textContent='Intră prin lansatorul de organizator al quizului.';return}
 const gen=++generation
 $('msg').textContent='Se verifică acordurile…'
 $('list').replaceChildren();urls.forEach(url=>URL.revokeObjectURL(url));urls=[]
 try{
  const {items}=await api('list')
  if(gen!==generation)return
  $('panel').hidden=false;$('zip').disabled=!items.length
  $('msg').textContent=items.length+' carduri cu acord activ'
  const entries=items.map(item=>{
   const box=document.createElement('article')
   box.innerHTML='<img loading="lazy" alt="Card"><p></p><button>PNG</button><button>Șterge</button>'
   const [get,del]=box.querySelectorAll('button')
   box.querySelector('p').textContent='Nr. '+item.number+' · '+new Date(item.at).toLocaleString('ro-RO')
   get.onclick=async()=>{
    try{const img=await api('download',item.id);if(img)save(img,filename(item));else await load()}
    catch(e){$('progress').textContent=e.message}
   }
   del.onclick=async()=>{
    if(working||!confirm('Ștergi definitiv acest card de pe server?'))return
    try{await api('remove',item.id);await load()}catch(e){$('progress').textContent=e.message}
   }
   $('list').append(box)
   return {item,box}
  })
  await pool(entries,async({item,box})=>{
   if(gen!==generation)return
   try{
    const img=await api('download',item.id)
    if(!img||gen!==generation){box.remove();return}
    const url=URL.createObjectURL(img);urls.push(url);box.querySelector('img').src=url
   }catch{box.querySelector('img').alt='Previzualizare indisponibilă'}
  })
 }catch(e){$('msg').textContent=e.message}
}
$('reload').onclick=()=>{if(!working){$('progress').textContent='';load()}}
$('zip').onclick=async()=>{
 if(working)return
 working=true;$('zip').disabled=true
 const files=[],report=$('progress')
 try{
  const {items}=await api('list')
  let count=0
  await pool(items,async item=>{
   const img=await api('download',item.id)
   if(img)files.push({...item,name:filename(item),data:new Uint8Array(await img.arrayBuffer())})
   report.textContent='Se pregătesc cardurile · '+(++count)+' / '+items.length
  })
  const latest=(await api('list')).items
  const valid=files.filter(f=>latest.some(i=>i.id===f.id&&i.at===f.at)).sort((a,b)=>a.name.localeCompare(b.name))
  if(valid.length!==latest.length)throw Error('Lista s-a schimbat. Actualizează și descarcă din nou.')
  if(!valid.length)throw Error('Nu sunt carduri aprobate.')
  const log=['Numar,Data_UTC,Versiune_acord,Fisier',...valid.map(f=>[f.number,f.at,f.consent,f.name].join(','))].join('\r\n')
  const note='Sunt de acord ca Hops Gallery să păstreze acest card cu fotografia și numele meu și să îl includă în postarea publică de grup de după Revelion, pe rețelele sociale.'
  save(makeZip([...valid,{name:'acorduri.csv',data:new TextEncoder().encode(log)},{name:'acord-v1.txt',data:new TextEncoder().encode(note)}]),'Hopwarts-carduri.zip')
  report.textContent=valid.length+' carduri în arhivă'
 }catch(e){report.textContent=e.message}
 finally{working=false;$('zip').disabled=false}
}
load()
