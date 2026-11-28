const clamp=n=>Math.max(0,Math.min(1,n));
export function peering(state) {
  const sight=state.peepshow;
  if(!sight || state.facing!==1)return 0;
  const at=state.actorX;
  if(at<830 || at>875)return 0;
  const separation=Math.abs(at-sight.rest);
  return clamp(1-separation/12)*clamp(1-Math.abs(state.locomotion?.vx??0)/95);
}
export function leanToRest(body,amount) {
  if(!amount)return;
  body.hip[0]-=4.5*amount;
  body.lean-=.16*amount;
  body.shoulder=[body.hip[0]+31*Math.sin(body.lean),body.hip[1]-31*Math.cos(body.lean)];
}
export function silvioAtRest(s,p) {
  const trial=s.peepshow?.trial;
  if(!trial || trial>=4 || p.x<829 || p.x>875)return null;
  const atBrim=trial===1 || (trial===2 && p.x<855);
  return {mode:"inspect",phase:"reach",load:.22,handWorldX:s.origin+p.x+(atBrim?23:18),
    handY:p.feetY-(atBrim?42:29)};
}
