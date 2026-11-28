const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));

// The hands bear the line on dry timber. A moving deck supplies its own
// translation, so the remaining stroke relative to the fitting sets the lean.
export function counterweight(state,pose) {
  const a=state.action;
  if(!a?.contacted || a.hands!==2)return;
  const x=(a.targetWorldX-a.contactWorldX)*state.facing;
  const y=a.targetY-a.contactY;
  if(!Number.isFinite(x+y))return;
  const pull=a.mode==="pull" || a.tool==="tackle" || a.tool==="haul-line";
  const idle=pull?-.5:(a.mode==="push"?.45:0);
  const horizontal=clamp(x/Math.max(12,Math.abs(y)*.65),-1,1);
  const leverage=Math.abs(horizontal)>.05?horizontal:idle;
  const held=a.load*(a.phase==="grasp"?a.progress:1);
  pose.hip[0]+=(6*leverage-1)*held;
  pose.hip[1]+=held*(4.8+Math.max(0,-leverage)*4);
  pose.lean+=held*leverage*.42;
}

// Keep the upper arm and forearm at their sewn lengths even at a floor-level
// handle. The boot positions remain those of the supporting boards.
export function followGrip(state,body){
  const a=state.action;
  if(!a?.contacted || !a.hands || body.mode>2)return;
  const [sx,sy]=body.shoulder;
  const hx=(a.handWorldX-state.actorWorldX)*state.facing,hy=a.handY-state.floorY;
  const dx=hx-sx-1,dy=hy-sy-1;
  const span=Math.hypot(dx,dy),transfer=1-36/Math.max(36,span);
  for(const point of [body.hip,body.shoulder]){
    point[0]+=dx*transfer;
    point[1]+=dy*transfer;
  }
}
