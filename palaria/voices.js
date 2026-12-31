// Download once per organizer tab. Decode only the current guest's MP3.
const hatAudio=(()=>{
 let pending
 function load(){
  if(night.demo)return Promise.resolve(null)
  return pending??=fetch('https://hopwarts-api.vladionut192.workers.dev/hat-audio',{
   method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify({admin}),signal:AbortSignal.timeout(30000)
  }).then(async r=>{
   if(!r.ok)throw Error('Nu am putut încărca replicile.')
   const data=await r.arrayBuffer()
   if(data.byteLength!==5637375)throw Error('Înregistrări incomplete.')
   return data
  }).catch(e=>{pending=null;throw e})
 }
 async function decode(ctx,[start,length,ms]){
  const data=await load()
  const clip=await ctx.decodeAudioData(data.slice(start,start+length))
  if(Math.abs(clip.duration*1000-ms)>250)throw Error('Durată incorectă.')
  return clip
 }
 // Replicile personale sunt înregistrate cu ~3 dB mai încet decât numele caselor.
 return {load,decode,gain:1.3}
})()
