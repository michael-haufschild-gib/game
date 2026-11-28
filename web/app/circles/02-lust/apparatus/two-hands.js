import { cast } from "../../../cast/company/puppet.js";
import { smooth } from "../../../cast/company/drawing.js";

const lower=370,upper=247,west=344,east=635;
function liftAt(pass,rag) {
  if(pass===1 && rag.x>=east-.05)return Math.min(1,Math.max(0,(lower-rag.y)/(lower-upper)));
  if(pass===2)return 1-smooth((east-rag.x)/(east-west));
  return 0;
}
function localHand(p,point,maxReach){
  const x=(point[0]-p.x)/p.size*p.facing-p.lean;
  const y=(point[1]-p.y)/p.size-p.dip;
  const dx=x-3,dy=y+50,reach=Math.min(1,maxReach/Math.max(.001,Math.hypot(dx,dy)));
  return [3+dx*reach,-50+dy*reach];
}
function reaching(p,rag,near,shame){
  const aim=[p.x+p.facing*(17+near*8),p.y-43+shame*8];
  const contact=[aim[0]+(rag.x-aim[0])*near,aim[1]+(rag.y-aim[1])*near];
  p.hand=localHand(p,contact,34);
  return p;
}
export function windLovers(state) {
  const rag=state.props[1],pass=state.seatShadowX;
  const breath=state.reducedMotion?0:Math.sin((state.time??0)*1.17);
  const caught=pass===4,miss=pass===3,lift=liftAt(pass,rag);
  const a=cast(319,411,.94,1),b=cast(661.5,411-123*lift,.95,-1);
  const seen=smooth(1-Math.abs(rag.x-west)/119),met=smooth(1-Math.abs(rag.x-east)/115);
  a.lean=1.6+2.9*seen;a.dip=.65*breath+(miss?2.7:0);
  a.head=miss?-.36:Math.max(-.18,Math.min(.24,(rag.y-352)/120));
  a.far=caught?[13,-41]:[-6,-30-.55*breath];a.stance=2.8;
  b.lean=1.1+2.8*met;b.dip=.6*breath+2.6*lift;
  b.head=.2-.5*lift;b.far=[-9,-48-7.2*lift];b.stance=4+2*lift;
  reaching(a,rag,seen,miss?1:0);reaching(b,rag,met,lift);
  return {waiting:a,returning:b,lift};
}
