const ORIGIN=6*960;
export const sections=["violin","viol","bassoon","flute","horn","drum"];
export const voice=i=>i===14?2:i===8?0:i%6;
export const fields=w=>Array.from({length:43},(_,i)=>w.orchestra_get(i));
export const clamp=n=>Math.max(0,Math.min(1,n));
export function fitting(side,data){
  const lift=data[0];
  if(side==="line")return {x:914,y:392+lift*15,stance:895,side};
  if(side==="pin")return {x:831+lift*10,y:408-lift*27,stance:853,side};
  return {x:745+lift*5,y:419-lift*39,stance:728,side:"toe"};
}
export function shelfSpot(index,data){
  const row=Math.floor(index/9),col=index%9,fold=data[7+index];
  const start=row?734:720;
  const x=775+(start+col*17.6-775)*data[3];
  return {x,y:445-(row?30:43)*data[3]+Math.sin(col*.8)*1.1,fold,row};
}
export function pencil(at){
  const end=shelfSpot(17,at);return {x:end.x-4,y:end.y-11};
}
export function rankMark(id,at){
  const pos=shelfSpot(id===0?14:8,at);return {x:pos.x,y:pos.y-10};
}
const segment=(x,y,a,b)=>{
  const dx=b[0]-a[0],dy=b[1]-a[1];
  const t=clamp(((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1));
  return Math.hypot(x-a[0]-t*dx,y-a[1]-t*dy);
};
const overWell=(x,y,r)=>x>=744-r*.4&&x<=810+r*.4&&y>=406&&y<=465;
function boardSide(x,y,d,r){
  const reach=Math.max(12,r);
  if(segment(x,y,[914,389],[942,401])<=reach || segment(x,y,[899,361],[914,403])<=reach)return "line";
  if(segment(x,y,[810,409],[843,381])<=reach)return "pin";
  if(segment(x,y,[d[4],d[5]],[810,409])<=reach)return x>799?"pin":"toe";
  if(overWell(x,y,r))return x>798?"pin":"toe";
  if(segment(x,y,[d[4],d[5]],[745+d[0]*5,419-d[0]*39])<=reach)return "toe";
  return null;
}
export function boardHit(mark,x,y,r,data){
  const side=boardSide(x,y,data,r);
  return side?{...mark,...fitting(side,data)}:null;
}
export function playerAt(x,y,r,data){
  if(data[3]<.77)return -1;
  let closest=Math.min(14,Math.max(8,r)),best=-1;
  for(let i=0;i<18;i++){
    const p=shelfSpot(i,data),d=Math.hypot(p.x-x,p.y-8-y);
    if(d<closest){closest=d;best=i;}
  }
  return best;
}
export function addressed(mark){return ORIGIN+mark.x;}
