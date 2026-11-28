// All lengths are measured from the same wick. A hand can be before the
// first brass edge, between sights, or downstream of both.
function intercepted(blade,x,y,tip){
  const [left,top,right,bottom]=blade;
  if(x<=left)return false;
  const slope=(y-tip)/x,near=tip+left*slope,far=tip+Math.min(right,x)*slope;
  return Math.min(near,far)<bottom && Math.max(near,far)>top;
}
function pass(f,x,y,tip){
  if(Math.abs(y-tip-f.slope*x)>1+f.flare*x)return 0;
  return Number(!f.blades.some(b=>intercepted(b,x,y,tip)));
}
export function ferryTransmission(f,x,y){
  if(x<=0)return 0;
  return .25*pass(f,x,y,-f.wickHalf)+.5*pass(f,x,y,0)+.25*pass(f,x,y,f.wickHalf);
}
export function packFerry(buffer,offset,sources){
  const i=sources.findIndex(s=>s.shape.ferry);
  if(i<0){buffer[offset]=0;return;}
  const f=sources[i].shape.ferry;
  buffer.set([i+1,f.slope,f.flare,f.wickHalf],offset);
  f.blades.forEach((b,k)=>buffer.set(b,offset+4+4*k));
}
