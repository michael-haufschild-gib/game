// A high quay lets Mara lower her waist past the edge. At a shallow bank her
// knees stay on the ground and her off hand bears her weight on the landing.
export function dipAmount(state) {
  return state.action?.mode==="dip" && state.locomotion?.mode!==7 ? state.action.kneel ?? 0 : 0;
}

export function leanOver(state,hip,lean) {
  const amount=dipAmount(state);
  const overhang=state.action?.overhang ?? 0;
  hip[0]+=(-4-hip[0])*amount;
  hip[1]+=(-19+13*overhang-hip[1])*amount;
  return lean+(1.40+.64*overhang-lean)*amount;
}

export function bankFoot(foot,amount,far) {
  if(amount<=0)return;
  const x=far?-27:-8;
  foot.x+=(x-foot.x)*amount;
  foot.y+=(-3.4-foot.y)*amount;
  foot.pitch+=((far?.80:-.08)-foot.pitch)*amount;
  if(far && amount>.01) {
    foot.kneeBlend=amount;
    foot.knee=[-3,-2.0];
  }
}

export function dipWrist(state,far,free) {
  const action=state.action;
  if(action?.mode!=="dip" || action.phase==="approach")return null;
  if(!far)return [(action.handWorldX-state.actorWorldX)*(state.facing ?? 1),action.handY-state.floorY];
  const amount=dipAmount(state);
  return [free[0]+(8-free[0])*amount,free[1]+(-1.4-free[1])*amount];
}
