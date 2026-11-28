import { cast,drawPuppet } from "../company/puppet.js";
import { floorAt } from "../ensemble/floor.js";
import { tread } from "../upstage/company/hands.js";
import { wrist } from "../ensemble/movement.js";
import { palm,sheet,square } from "./material.js";
const approach=(t,shift)=>Math.max(0,Math.min(1,t-shift));
function reach(p,point,other=false) {
  const hand=[(point[0]-p.x)/(p.facing*p.size)-p.lean,(point[1]-p.y)/p.size-p.dip];
  if(other)p.far=hand;else p.hand=hand;
}
function body(r,x,name,facing,hand,footY) {
  const size=name==="ottavia"?.96:1.05;
  const y=footY??floorAt(r.terrain,r.origin+x);
  const p=cast(x,y,size,facing);
  p.profile=1;
  const t=r.reducedMotion?0:r.time;
  const tremor=name==="leone"?.52*Math.sin(t*7.1)*Math.cos(t*1.73):0;
  p.dip=(name==="leone"?1.5:2.6)+Math.sin(t*.77+x)*.32;
  p.head=.17+Math.sin(t*.49+x)*.025;
  p.lean=1.45;
  if(hand)reach(p,[hand[0]+tremor,hand[1]+tremor*.33]);
  return p;
}
function targetHand(s,props,which) {
  if(s.signed===3)return null;
  const leaving=which===1 && s.striking===2;
  const handle=props.get(s.striking===which || leaving?2400:2400+which);
  return handle?[handle.x,handle.y]:null;
}
function legs(p,r,which,mode,velocity) {
  if(mode===3 || mode===4){p.soles=[[-8,-5],[11,-14]];p.lean=2.7;return;}
  if(Math.abs(velocity)<2)return;
  p.feet=[[-7,0],[6,0]];
  const home=(which===1?879:953)+52*960-r.origin;
  tread(p,home,.5,x=>floorAt(r.terrain,r.origin+x));
  p.soles=p.feet;p.hand[0]+=p.soles[0][0]*.38;p.far[0]+=p.soles[1][0]*.38;
}
function neighbour(ctx,r,props,i,role) {
  const s=r.backcourt,which=i+1,[world,y,vx,,mode,facing]=s.people[i],x=world-r.origin;
  if(x<0 || x>=960)return;
  const at=targetHand(s,props,which),awaiting=s.placed===which && Math.abs(vx)<2 && r.scene===53;
  const receive=props.get(2411),point=awaiting?[receive.x,receive.y]:at;
  const hand=point && Math.abs(point[0]-x)<34?point:null;
  const side=hand?Math.sign(hand[0]-x)||1:facing;
  const p=body(r,x,role,side,hand,y);legs(p,r,which,mode,vx);
  if(s.striking && hand && (s.striking===which || which===1)){
    p.dip+=2*Math.sin(Math.PI*s.stroke);reach(p,hand);
    if(which===2)reach(p,[hand[0]-1,hand[1]+3],true);
  }
  if(s.signed&which)p.head-=.26;
  drawPuppet(ctx,role,p);
  if(s.signed===3 && which===1)square(ctx,p.x-5*p.facing,p.y-30);
  if(s.destination===2 && which===2){
    const hand=wrist(p);sheet(ctx,hand.x-2,hand.y-1,6.3,9.2);
  }
}
export function signatories(ctx,r,props) {
  if(r.backcourt.leftForSquare)return;
  neighbour(ctx,r,props,0,"ottavia");
  neighbour(ctx,r,props,1,"leone");
}
export function fingers(ctx,s,p) {
  if(!s.striking)return;
  const lift=approach(s.stroke,.75)*4;
  palm(ctx,[p.x+1,p.y+lift],s.striking===1?1:-1);
  if(s.striking===2)palm(ctx,[p.x-2,p.y+3+lift],1);
}
export function host(ctx,r,person,x,side,target) {
  const p=body(r,x,person,side,target);
  drawPuppet(ctx,person,p);
}
