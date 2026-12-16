// Hopwarts • curierul capsulelor. Rulează doar instaleaza() din contul expeditorului.
function instaleaza(){
  const p=PropertiesService.getScriptProperties();
  if(!p.getProperty('key'))p.setProperty('key',Utilities.getUuid()+Utilities.getUuid());
  const fingerprint=Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,p.getProperty('key')).map(b=>('0'+((b+256)%256).toString(16)).slice(-2)).join('');
  console.log('Amprenta publică pentru panoul de organizator: '+fingerprint);
  opreste('colecteaza');
  opreste('livreaza');
  ScriptApp.newTrigger('colecteaza').timeBased().everyMinutes(1).create();
  ScriptApp.newTrigger('livreaza').timeBased().at(new Date('2027-12-31T08:00:00Z')).create();
}
function opreste(name){
  ScriptApp.getProjectTriggers().filter(t=>t.getHandlerFunction()===name).forEach(t=>ScriptApp.deleteTrigger(t));
}
function cere(op,job){
  const payload=JSON.stringify({op:op,key:PropertiesService.getScriptProperties().getProperty('key'),job:job});
  const response=UrlFetchApp.fetch('https://hopwarts-quiz-2027.vladionutz.chatgpt.site/play',{method:'post',contentType:'text/plain',payload:payload,muteHttpExceptions:true});
  if(response.getResponseCode()!==200)throw Error('Conectează curierul în panoul Hopwarts.');
  return JSON.parse(response.getContentText());
}
function colecteaza(){
  if(Date.now()>=Date.parse('2027-01-02T22:00:00Z'))return opreste('colecteaza');
  proceseaza(false);
}
function livreaza(){
  if(Date.now()>=Date.parse('2028-01-02T00:00:00Z'))return opreste('livreaza');
  opreste('livreaza');
  ScriptApp.newTrigger('livreaza').timeBased().after(15*60000).create();
  if(Date.now()<Date.parse('2027-12-31T08:00:00Z'))return;
  proceseaza(true);
}
function proceseaza(final){
  const lock=LockService.getScriptLock();
  if(!lock.tryLock(500))return;
  try{
    const end=Date.now()+220000;
    while(Date.now()<end && MailApp.getRemainingDailyQuota()>0){
      const m=cere('mailNext');
      if(!m.job)return;
      if((m.kind==='sealed')!==final)throw Error('Verifică data curierului.');
      const subject=final?'Scrisoarea ta de acum un an • Hopwarts':'Codul tău pentru Capsula timpului • Hopwarts';
      const body=final?['Salut din noaptea de Revelion de la Hops Gallery!','','Acum un an ți-ai lăsat câteva rânduri. Iată-le.','',m.text,'','La mulți ani!','Hops Gallery · Galați'].join('\n'):['Codul tău Hopwarts este '+m.text+'.','Este valabil 30 de minute.','Dacă nu ai cerut acest cod, ignoră mesajul.'].join('\n');
      MailApp.sendEmail({to:m.to,subject:subject,body:body,name:'Hopwarts • Hops Gallery'});
      cere('mailAck',m.job);
    }
  }finally{lock.releaseLock()}
}
