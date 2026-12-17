;(()=>{
 const dock=document.getElementById('dock')
 const page=location.pathname.split('/')[1]
 const query=new URLSearchParams(location.search)
 if(page==='clasament'&&(query.has('asteptare')||query.has('tv')))return
 if(page!=='quiz'&&sessionStorage.hostKey){
  dock.innerHTML='<a href="/director/">Panoul Directorului</a>'
  dock.hidden=false
  return
 }
 const active={clasament:'cup',card:'pass',meniu:'potions',capsula:'map',gringotts:'cup',boggart:'cup',vraji:'cup',duel:'cup',album:'pass'}[page]
 const links=[
  ['cup','Cupa','/clasament/','M6 3h12v5a6 6 0 0 1-12 0zM6 5H2q0 7 5 7m11-7h4q0 7-5 7m-5 2v6m-5 1h10'],
  ['pass','Pașaport','/quiz/#tab=pass','M3 4h15a2 2 0 0 1 2 2v15H5a2 2 0 0 1-2-2zM6 4v17m7-14 1.4 3.5L18 12l-3.6 1.5L13 17l-1.4-3.5L8 12l3.6-1.5z'],
  ['map','Hartă','/quiz/#tab=map','M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3zM9 2v17m6-14v17'],
  ['post','Poștă','/quiz/#tab=post','M2 5h20v14H2zM2 5l10 8L22 5'],
  ['potions','Poțiuni','/meniu/','M9 3h6M10 3v6L4 19q-1 2 2 2h12q3 0 2-2L14 9V3M7 14q3-2 5 0t5 0'],
 ]
 for(const [id,label,href,path] of links){
  const link=document.createElement('a')
  link.href=href
  link.dataset.page=id
  link.innerHTML=`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="${path}"/></svg>${label}`
  if(active===id)link.setAttribute('aria-current','page')
  if(page==='quiz'&&href.startsWith('/quiz/')){
   link.addEventListener('click',e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
    e.preventDefault()
    jump(id)
   })
  }
  dock.append(link)
 }
 if(page!=='quiz')dock.hidden=false
})()
