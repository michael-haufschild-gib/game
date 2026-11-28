import { stroke } from "../../../cast/company/drawing.js";
import { patch,truss } from "./paper.js";
export function bolster(c,x,y,amount=0){
  const h=2+amount*5;
  patch(c,[[x-17,y+1],[x-14,y-h],[x-6,y-h-1],[x+9,y-h-.5],[x+17,y-2],[x+16,y+3],[x-13,y+4]],"#81776a","#504539");
  for(const d of [-11,-6,5,10])stroke(c,[[x+d-1,y-h+1],[x+d+.6,y+1]],"#a19681",.8);
  stroke(c,[[x-16,y],[x-12,y-2],[x-9,y]],"#574437",1.2);
}
function receivedLoad(s,i,distance){
  if(s.route===2&&s.resolved)return {loaded:true,lower:s.bales};
  if(s.route!==1||(!s.carried&&!s.posts))return {loaded:false,lower:0};
  const posted=Boolean(s.posts&(1<<i));
  return {loaded:true,lower:posted?Math.max(0,1-distance/40):0};
}
export function handling(r,s,i,t,world,home){
  const load=receivedLoad(s,i,Math.abs(world-home));
  const working=load.lower>.99&&!r.reducedMotion;
  const packing=working?Math.sin(r.time*[1.22,.91][i]+i*2.1):0;
  const moving=t>.001&&t<.999,direction=s.route===1?-1:1;
  const mark=t<=.001?[-1,1][i]:[1,-1][i];
  return {...load,moving,packing,face:moving?direction:mark};
}
export function received(c,b){
  if(!b.loaded)return;
  if(b.lower>.65)bolster(c,15,-2.5,b.lower);
  truss(c,13+b.lower*2,-20+b.lower*12,.04+b.lower*.08,.96-.59*b.lower);
}
