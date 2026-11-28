import { floorAt } from "../../../cast/ensemble/floor.js";
const clamp=x=>Math.min(1,Math.max(0,x));
export function boards(r,x){
  const deck=r.ride,world=r.origin+x;
  if(deck?.type===6 && world>=deck.left && world<=deck.right)
    return deck.y0+(deck.y1-deck.y0)*(world-deck.left)/(deck.right-deck.left);
  return floorAt(r.terrain??[],world);
}
function sole(p,x,height,lift){
  const y=height(x),pitch=Math.atan((height(x+8*p.facing*p.size)-y)/(8*p.size));
  return [(x-p.x)/(p.size*p.facing),(y-p.y-lift)/p.size-1,pitch];
}
function footfall(p,origin,i,height,walk){
  const stride=30*p.size,from=origin+stride*(i*.5-.055);
  const at=(p.x-from)/stride,board=Math.floor(at),part=at-board,t=clamp((part-.60)/.40);
  const x=from+stride*(board+.28+t*t*(3-2*t));
  return sole(p,x,height,walk?4*p.size*Math.sin(t*Math.PI):0);
}
export function shoes(p,height,origin,walk){
  p.soles=[footfall(p,origin,0,height,walk),footfall(p,origin,1,height,walk)];
}
export function fingers(p,target,far=false){
  const hand=[(target.x-p.x)/(p.facing*p.size*p.profile)-p.lean,(target.y-p.y)/p.size-p.dip];
  if(far)p.far=hand;else p.hand=hand;
}
export function entered(s){
  if(s.eye!==2)return 0;
  if(s.route===2)return 1;
  if(Math.abs(s.clerk-s.stool)<=2&&s.palm)return 1;
  return clamp((275-s.clerk)/Math.max(1,275-s.stool));
}
export function callerMark(s){
  const inside=entered(s);
  return {x:148+26*inside,y:358-7*inside};
}
export function callerPose(r){
  const s=r.wicket,inward=entered(s),home=131+28*inward;
  const x=home+s.walk*(858-home),p={x,y:boards(r,x),size:.84,facing:1,profile:1,
    stance:0,lean:1.6*inward,dip:1.6*inward,head:-.10+.13*inward};
  shoes(p,t=>boards(r,t),131,s.walk>0 || inward>0&&inward<1);
  p.far=[5,-36.3]; // The folded original in her rust coat's breast pocket.
  if(s.walk>0)p.hand=[8+Math.sin(x*.2)*3,-35];
  else fingers(p,callerMark(s));
  return p;
}
export function clerkPose(r){
  const s=r.wicket,walk=r.drama?.wicketClerk?s.walk:0;
  const x=s.clerk+walk*(804-s.clerk),face=s.palm&&s.eye===1?1:-1;
  const speaking=s.reply??0;
  const seated=clamp(1-Math.abs(x-s.stool)/24)*s.palm;
  const p={x,y:boards(r,x),size:1.01,facing:face,profile:1,stance:0,
    lean:.6+2.9*speaking+1.3*seated,dip:1+4.2*seated,head:.02+.21*speaking+.11*seated};
  const travel=walk>0 || Math.abs(s.clerk-(s.palm?s.stool:275))>1;
  shoes(p,t=>boards(r,t),275,travel);
  fingers(p,{x:x+(face===1?13:-16),y:370+walk*9});
  p.far=[3+17*speaking,-34-14*speaking];
  return p;
}
