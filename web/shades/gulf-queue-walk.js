import { smooth } from "../company/drawing.js";
import { gulfBridge } from "./gulf.js";
import { envelope } from "./paper.js";

const people=[
  [.055,13,.02], [.130,11,.51], [.166,15,.01], [.224,13,.52], [.301,16,.03],
  [.366,12,.5], [.436,22,0], [.459,20.8,.5], [.539,16,.02], [.591,12,.5],
  [.695,13,0], [.769,14,.53], [.820,12,.01],
];
const pitch=6.8,steps=5;
const ear=[[0,0],[.34,1],[1.26,1],[2.45,0]];
const unit=x=>Math.max(0,Math.min(1,x));
export const stone=(picture,x)=>picture[1]+picture[3]*gulfBridge((x-picture[0])/picture[2]);
const target=(u,m)=>m[0]+u*m[2];

// Integrated velocity with a finite ease into the obstruction. At five full
// steps both feet are on the stone, regardless of the actor's starting side.
function closing(seconds){
  const x=Math.max(0,seconds*.65);
  if(x<steps-1)return x;
  const u=unit((x-steps+1)/2);
  return steps-1+2*u-u*u;
}
function leaving(seconds){
  const t=Math.max(0,seconds)*.82;
  return t<=1?.5*t*t:t-.5;
}
function journey(room,u,age){
  const lag=(1-u)*1.2;
  if(room.reducedMotion)return room.lowerRowNamed?steps+5:steps;
  if(room.lowerRowNamed)return steps+leaving(age-lag);
  return closing(age-lag);
}
function shoe(picture,base,travel,offset,damaged,back){
  const q=travel+offset,n=Math.floor(q),turn=q-n,duty=damaged?.58:.63;
  const air=unit((turn-duty)/(1-duty)),rise=Math.sin(Math.PI*air)*(damaged?.48:1.82);
  const ankle=damaged?-1.25:0;
  const x=base+(n-offset+.30+smooth(air))*pitch+ankle;
  const y=stone(picture,x)-rise,toe=x+(damaged?1.85:1.42);
  return {x,y,toe,tip:stone(picture,toe)-rise*(damaged?.27:.85),rise,back,damaged};
}
function person(def,id,room,picture,age){
  const [u,height,phase]=def,paired=id===6 || id===7;
  const travel=journey(room,paired?.447:u,age);
  const base=target(u,picture),x=base+travel*pitch;
  const near=shoe(picture,base,travel,phase,id===6,false);
  const far=shoe(picture,base,travel,phase+.5,false,true);
  const beat=room.reducedMotion?0:envelope((room.houseCall?.afterStrike??-4)-u*.97,ear);
  return {id,x,y:stone(picture,x),height,near,far,travel,beat};
}
export function queueWalk(room,picture,age){
  return people.map((def,id)=>person(def,id,room,picture,age));
}
// The named row is offstage at the moment of discovery in I.7. On her
// next view of the Gulf, Mara can see the release from the waiting places.
// Staying away while the procession leaves never winds it back onto stage.
const release=new WeakMap();
export function viewAge(ctx,room){
  const now=room.time??0;
  if(!room.lowerRowNamed){release.delete(ctx);return now;}
  if(!release.has(ctx))release.set(ctx,now);
  return Math.max(0,now-release.get(ctx));
}
