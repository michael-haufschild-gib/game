// The boatman's version enters the answer a half beat early. Two back desks
// can carry the phrase over a near breath without either mouth running on.
export const bar=6.4,ringTime=4.7;
export const directs={
  neri:["jettyvoices/neri",1,.72],
  ada:["acoustics/ada",1,.86],
  washer:["chorus/alto",1,.74],
  caulker:["chorus/tenor",.5,.85],
};
const A=220,C=261.626,B=246.942;
const lines={
  neri:[[.29,A,.48],[.96,C,.48],[1.62,B,.91]],
  ada:[[1.62,A,.48],[2.29,C,.48],[2.96,B,.88]],
  washer:[[2.90,C,.67],[3.72,B,.88]],
  caulker:[[3.59,A,.77],[4.52,B,1.19]],
};
export function amplitude(n){
  if(!n)return 0;
  return Math.min(1,n.age/.105)*Math.min(1,Math.max(0,(n.length-n.age)/.15));
}
export function voicesAt(age){
  const notes=[],throats={};
  const epoch=Math.floor(age/bar),beat=age%bar;
  for(const [role,part] of Object.entries(lines)){
    const i=part.findIndex(([start,,length])=>beat>=start&&beat<start+length);
    if(i<0){throats[role]=0;continue;}
    const [start,hz,length]=part[i],[clip,octave,power]=directs[role];
    const n={role,clip,hz:hz*octave,power,length,age:beat-start,id:role+"-"+epoch+"-"+i};
    throats[role]=amplitude(n);notes.push(n);
  }
  return {notes,throats};
}
export function jettyScore(s,last){
  const hold=f=>f?.jettySong?.hold===true;
  if(hold(s))return "hold";
  if(s?.jettySong?.encore&&!last?.jettySong?.encore)return "encore";
  if(s.scene===35&&hold(last))return "release";
  return null;
}
