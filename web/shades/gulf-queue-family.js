import { smooth } from "../company/drawing.js";

const unit=x=>Math.max(0,Math.min(1,x));
function body(p,dip,lean){
  const {x,y,height:h}=p;
  const hip=[x+.12*lean,y-h*.39+dip];
  const neck=[x+lean,y-h*.81+dip];
  return {hip,neck,shoulder:[neck[0]+.45,neck[1]+h*.11],head:[neck[0]+.2,neck[1]-h*.07]};
}
function reaching(shoulder,wrist,depth,side){
  return [shoulder,[(shoulder[0]+wrist[0])*.5+side,(shoulder[1]+wrist[1])*.5+depth],wrist];
}
export function supportPair([father,daughter],open){
  // She sees his short foot fail to clear the coping, then braces before
  // the queue closes. On release her head turns into the road ahead.
  const stop=smooth(unit((father.travel-3.35)/1.4));
  const departure=open?smooth(unit((father.travel-5)/1.5)):0;
  const turned=stop*(1-departure),hurt=father.far.rise/1.82;
  const weight=.19+.43*hurt+.38*turned;
  const a=body(father,.26*father.near.rise+weight*.91,1.35+weight*1.85);
  const b=body(daughter,.22*daughter.near.rise+weight*1.72,1.02-turned*2.55-weight*.55);
  const wrist=[a.shoulder[0]+(b.shoulder[0]-a.shoulder[0])*.57,
    (a.shoulder[1]+b.shoulder[1])*.5+1.85+weight*.68];
  const arm=reaching(a.shoulder,wrist,2.0,-.2);
  const support=reaching(b.shoulder,wrist,2.35+.9*weight,.45);
  return {a,b,arm,support,wrist,turned,weight};
}
