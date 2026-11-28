import { workStroke } from "./work-stroke.js";
import { floorAt } from "./floor.js";
const clamp=n=>Math.max(0,Math.min(1,n));
const ease=n=>{const u=clamp(n);return u*u*(3-2*u);};
const ramp=(n,a,b)=>ease((n-a)/(b-a));
const pulse=(n,a,b,c,d)=>ramp(n,a,b)-ramp(n,c,d);
function step(origin,x,phase,stride,h) {
  const d=x-origin;
  const pos=d/stride+phase,cell=Math.floor(pos),part=pos-cell;
  const swing=ramp(part,.47,1);
  const wx=origin+(cell+swing-phase+.24)*stride;
  const lift=Math.sin(swing*Math.PI)*h;
  return [wx,lift,-.036*lift*Math.cos(swing*Math.PI)];
}
function feet(p,area,base,stride) {
  const make=off=>{
    const [x,lift,pitch]=step(base,p.x,off,stride*p.size,4.6);
    const y=floorAt(area.terrain,area.origin+x);
    return [(x-p.x)/p.facing/p.size,(y-p.y-lift)/p.size-1,pitch];
  };
  return [make(.04),make(.54)];
}
function stage(t,rest){
  const phase=(t%1+1)%1;
  const depart=.11+rest*.28,arrive=depart+.21,leave=.66+rest*.13;
  const travel=ramp(phase,depart,arrive)-ramp(phase,leave,leave+.22);
  const turn=1-2*pulse(phase,leave-.06,leave,leave+.22,leave+.28);
  const lift=pulse(phase,.01,depart-.045,depart+.02,depart+.07);
  const work=pulse(phase,arrive+.02,arrive+.12,leave-.09,leave-.01);
  return {travel,turn,lift,work};
}
export function blocking(area,pose,job,route,clock) {
  const [period,,wristX,wristY,bend,weight,stride,rest]=job.notes;
  const beat=stage(clock/period,rest);
  const distance=route.end-route.start;
  const side=Math.sign(distance)||pose.facing;
  const x=route.start+distance*beat.travel;
  const face=side*beat.turn;
  const p={...pose,x,y:floorAt(area.terrain,area.origin+x),facing:Math.sign(face)||side};
  p.profile=Math.max(.14,Math.abs(face));
  p.soles=feet(p,area,route.start,stride*1.8);
  p.dip=beat.work*bend+beat.lift*bend*.55;
  p.lean=weight*(beat.work+.45*beat.lift);
  p.hand=[7+(wristX-7)*beat.work+5*beat.lift,-36+(wristY+36)*beat.work-7*beat.lift];
  p.far=[-3+(weight*2+2)*beat.lift+9*beat.work,-35-7*beat.lift+3*beat.work];
  p.head=beat.work*.26-beat.lift*.20+.06*Math.sin(clock*.67);
  p.work=beat.work;p.task=job.name;p.travel=beat.travel;
  workStroke(p,job.name,clock);
  return p;
}
export function wrist(p,far=false) {
  const hand=far?p.far:p.hand;
  return {x:p.x+p.facing*p.size*p.profile*(hand[0]+p.lean),y:p.y+p.size*(hand[1]+p.dip)};
}
