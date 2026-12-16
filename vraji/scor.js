window.cupaScores=async()=>{
 const [file,live]=await Promise.all([
  fetch('/clasament/scor.json?t='+Math.floor(Date.now()/15000),{cache:'no-store',signal:AbortSignal.timeout(9000)}).then(r=>r.json()),
  fetch('https://hopwarts-quiz-2027.vladionutz.chatgpt.site/play',{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify({op:'spellScores'}),signal:AbortSignal.timeout(8500)}).then(r=>r.json()).catch(()=>null)
 ])
 const offline=!live?.bonus||live.bonus.length!==4||!live.bonus.every(Number.isSafeInteger)
 if(!offline)sessionStorage.spellBonus=JSON.stringify(live)
 const {bonus,at}=offline?JSON.parse(sessionStorage.spellBonus||'{"bonus":[0,0,0,0],"at":0}'):live
 return {scores:file.scores.map((n,i)=>n+bonus[i]),updated:Math.max(Date.parse(file.updated)||0,at)||null,bonus,offline}
}
