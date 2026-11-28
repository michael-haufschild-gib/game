import { polygonDistance } from "../../../scenery/kit/shape-distance.js";

export const wick = [393, 370];
export const clip = [632, 353];
export const datum = 368.7;
export const slideScale = .215;
export const sheetEdge = [[-29,-19],[-24,-22],[2,-20],[25,-22],[51,-19],[53,3],[51,24],
  [32,23],[14,26],[-3,23],[-27,24],[-28,8]];
const tab = [[8,6],[17,1],[27,4],[33,11],[43,13],[42,18],[20,17],[9,21]];
const unit = n => Math.max(0,Math.min(1,n));
let previous;
const optics=new WeakMap();
export function witnessPickDistance(p,_all,[x,y],s){
  if(p.id===4)return polygonDistance(x-clip[0],y-clip[1],tab);
  if(p.id===8 && p.state===2 && s.deposition?.[0]===2)return polygonDistance(x-p.x,y-p.y,sheetEdge);
  return Infinity;
}
export function bearing(r){
  const boat=r.props[6],angle=boat.angle;
  if(previous?.x===boat.x && previous.y===boat.y && previous.angle===angle && previous.fit.shaft===r.shadowX)return previous.fit;
  const cs=Math.cos(angle),sn=Math.sin(angle);
  // Two cheek plates fastened to opposite ends of the hull. The holes rotate
  // with those plates. The older forward one sits lower on the stem.
  function slit(u){
    const t=(boat.x+u-wick[0])/(clip[0]-wick[0]);
    const rest=wick[1]+t*(360-wick[1])-377;
    const seat=boat.y+u*sn+rest*cs;
    // A gravity-return flap pivots from the low cheek. Its weighted tail
    // stays plumb while the long foot bears against the rolling hull.
    const bite=Math.abs(sn)*47;
    const x=boat.x+u*cs-rest*sn,y=seat-bite,half=15.4-bite;
    // Each lip has a finite depth along the light path. The thin upright
    // carrying the weights runs beside the image, outside the optical lane.
    const crown=[x-3,seat-19,x+3,y-half+1],flap=[x-2,y+half-1,x+3.2,seat+17.4];
    return {x,y,half,seat,bite,crown,flap};
  }
  const fit={shaft:r.shadowX,windows:[slit(-35),slit(35)]};
  previous={x:boat.x,y:boat.y,angle,fit};return fit;
}
export function rayAt(f,x){return wick[1]+(x-wick[0])*(f.shaft-wick[1])/(clip[0]-wick[0]);}
function projected(window,x,side){
  const upper=side<0,b=upper?window.crown:window.flap;
  const height=(upper?b[3]:b[1])-wick[1];
  const front=height/(b[0]-wick[0]),back=height/(b[2]-wick[0]);
  return wick[1]+(x-wick[0])*(upper?Math.max(front,back):Math.min(front,back));
}
export function paperWindow(f,x){
  const rims=f.windows;
  const top=Math.max(...rims.map(w=>projected(w,x,-1)));
  const bottom=Math.min(...rims.map(w=>projected(w,x,1)));
  return [top,bottom];
}
export function rayReaches(f,x,y){
  if(Math.abs(y-rayAt(f,x))>lampHalf(f,x))return false;
  const [top,bottom]=paperWindow(f,x);
  return y>=top && y<=bottom;
}
const knuckles=[[643,353],[647,354],[650,358],[652,360],[653,363],[654,366]];
export function cuffExposure(room){
  if(room.props[8]?.state!==2 || room.deposition?.[0]!==2)return 0;
  const f=bearing(room);
  return knuckles.filter(([x,y])=>rayReaches(f,x,y)).length/knuckles.length;
}
export function lampHalf(f,x){
  // A split mask wider above the sight lane admits both magic-lantern heads.
  const upper=unit((352-f.shaft)/42);
  return 1+(22+23*upper)*(x-wick[0])/(clip[0]-wick[0]);
}
export function ferryOptics(f){
  if(optics.has(f))return optics.get(f);
  const run=clip[0]-wick[0];
  const relative=box=>box.map((n,i)=>n-wick[i%2]);
  const beam={slope:(f.shaft-wick[1])/run,flare:(lampHalf(f,clip[0])-1)/run,wickHalf:.85,
    blades:f.windows.flatMap(w=>[relative(w.crown),relative(w.flap)])};
  optics.set(f,beam);return beam;
}
export function guideFit(r){
  const f=bearing(r),angle=Math.atan2(f.shaft-wick[1],clip[0]-wick[0]);
  return {f,angle,lever:r.props[2],rest:r.props[5]};
}
