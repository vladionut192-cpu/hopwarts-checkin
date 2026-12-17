// Coordinates are fractions of the square drawing area, measured in hundredths.
const runes=[
 ['Scânteia',[ [61,13],[27,55],[67,47],[39,88] ]],
 ['Aripa',[ [14,65],[32,26],[50,64],[68,26],[86,65] ]],
 ['Coroana',[ [14,35],[24,77],[76,77],[86,35],[63,53],[50,20],[37,53] ]],
 ['Vârtejul',Array.from({length:64},(_,i)=>{const a=i/63*3.4*Math.PI,r=39-i*.5;return [50+r*Math.cos(a),50+r*Math.sin(a)]})],
 ['Steaua',[ [15,39],[85,39],[28,81],[50,14],[72,81],[15,39] ]],
 ['Inima',Array.from({length:97},(_,i)=>{const a=i*Math.PI/48;return [50+2.25*16*Math.sin(a)**3,45-2.2*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))]})],
 ['Clepsidra',[[24,22],[76,22],[24,78],[76,78],[24,22]]],
 ['Valul',Array.from({length:80},(_,i)=>[11+i*78/79,50-23*Math.sin(i*4*Math.PI/79)])],
 ['Diamantul',[[50,10],[82,50],[50,90],[18,50],[50,10],[50,90]]],
 ['Infinitul',Array.from({length:97},(_,i)=>[50-39*Math.cos(i*Math.PI/48),50+21*Math.sin(i*Math.PI/24)])],
 ['Cheia',[[72,76],[81,67],[68,54],[60,62],[38,40],[25,42],[17,32],[20,20],[33,16],[43,26],[38,40]]],
 ['Luna',[[64,14],[45,13],[25,26],[16,49],[25,72],[46,86],[67,83],[80,70],[61,72],[43,60],[39,41],[47,24],[64,14]]]
]
function traceLength(a,b){return Math.hypot(a[0]-b[0],a[1]-b[1])}
function sampleTrace(points,n=64){
 const distances=[0]
 for(let i=1;i<points.length;i++)distances.push(distances[i-1]+traceLength(points[i-1],points[i]))
 const total=distances.at(-1),line=[]
 let j=1
 for(let i=0;i<n;i++){
  const t=total*i/(n-1)
  while(j<points.length-1&&distances[j]<t)j++
  const k=(t-distances[j-1])/(distances[j]-distances[j-1]||1)
  line.push(points[j-1].map((x,z)=>x+k*(points[j][z]-x)))
 }
 return {total,line}
}
function grade(index,points){
 const target=sampleTrace(runes[index][1]),path=sampleTrace(points)
 const ratio=path.total/target.total
 if(ratio<.72||ratio>1.55)return 0
 const errors=path.line.map((v,i)=>traceLength(v,target.line[i]))
 if(errors[0]>13||errors.at(-1)>14||Math.max(...errors)>26)return 0
 const avg=errors.reduce((s,n)=>s+n,0)/errors.length
 if(avg>10)return 0
 return Math.max(10,Math.round(30-Math.max(0,avg-2)*2.1))
}
