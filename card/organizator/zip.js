// Uncompressed ZIP entries for already compressed PNG files. ASCII filenames only.
function makeZip(files){
 const table=Uint32Array.from({length:256},(_,c)=>{
  for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0)
  return c
 })
 const bytes=(...fields)=>{
  const buf=new Uint8Array(fields.reduce((n,[size])=>n+size,0)),view=new DataView(buf.buffer)
  let p=0
  for(const [size,value] of fields){
   if(size===2)view.setUint16(p,value,true)
   else view.setUint32(p,value,true)
   p+=size
  }
  return buf
 }
 const body=[],dir=[]
 let offset=0,len=0
 for(const {name,data} of files){
  let sum=0xffffffff
  for(const b of data)sum=table[(sum^b)&255]^(sum>>>8)
  const n=new TextEncoder().encode(name)
  const common=[[2,20],[2,0],[2,0],[2,0],[2,33],[4,~sum],[4,data.length],[4,data.length],[2,n.length],[2,0]]
  const header=bytes([4,0x04034b50],...common)
  const index=bytes([4,0x02014b50],[2,20],...common,[2,0],[2,0],[2,0],[4,0],[4,offset])
  body.push(header,n,data);dir.push(index,n)
  offset+=header.length+n.length+data.length;len+=index.length+n.length
 }
 return new Blob([...body,...dir,bytes([4,0x06054b50],[2,0],[2,0],[2,files.length],[2,files.length],[4,len],[4,offset],[2,0])],{type:'application/zip'})
}
