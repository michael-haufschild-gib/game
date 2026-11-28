import { cast,drawPuppet } from "../../../cast/company/puppet.js";
function wrist(p,x,y){
  return [(x-p.x)/(p.size*p.facing)-p.lean,(y-p.y)/p.size-p.dip];
}
export function pressman(c,s){
  const bearing=s.support,peeling=s.paired&&!s.joined;
  const p=cast(bearing+21,423,1.17,-1);
  p.dip=peeling?14:3;p.lean=peeling?4:1;
  p.head=peeling?.39:.21;p.stance=peeling?3.7:1.3;
  p.hand=peeling?wrist(p,bearing,400):[12,-40];
  p.far=peeling?[9,-34]:[-4,-31];
  const step=(bearing-757)/7;p.soles=[[-6+Math.sin(step)*3,-1],[6-Math.sin(step)*3,-1]];
  drawPuppet(c,"printer",p);
}
