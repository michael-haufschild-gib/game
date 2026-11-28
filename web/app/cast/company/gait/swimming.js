const clamp=(v,low,high)=>Math.max(low,Math.min(high,v));
const mix=(a,b,t)=>a+(b-a)*t;

function movement(state){
  const {vx,vy}=state.locomotion;
  return {travel:clamp(Math.abs(vx)/63,0,1),descent:clamp(vy/58,-1,1)};
}

export function swimBody(state){
  const {travel,descent}=movement(state);
  const depth=state.floorY-(state.locomotion.localWaterline??state.locomotion.waterline);
  const tucked=clamp((depth-31)/29,0,1);
  return {hip:[-3-8*travel,mix(.6,-17,travel)-4*tucked],
    lean:.26+.91*travel+.38*descent+.72*tucked*(1-.58*travel)};
}

export function swimHand(state,body,far){
  const {travel,descent}=movement(state),t=(state.locomotion.stroke??0)+Number(far)*Math.PI;
  const [x,y]=body.shoulder,extension=Math.cos(t),recovery=Math.sin(t);
  const surface=(state.locomotion.localWaterline??state.locomotion.waterline)-state.floorY;
  const rest=[8+10*extension,clamp(surface-y+5,8,26)+4*recovery];
  const drive=[5+26*extension,2+12*recovery+8*descent*extension];
  return [x+mix(rest[0],drive[0],travel),y+mix(rest[1],drive[1],travel)];
}

export function swimFoot(state,far){
  const {travel,descent}=movement(state);
  const t=(state.locomotion.stroke??0)+Number(far)*Math.PI+.68,kick=Math.sin(t),fold=(1+Math.cos(t))*.5;
  const x=mix(-8-10*fold,-41+12*fold,travel);
  const wx=state.actorWorldX+x*state.facing;
  const bed=state.terrain?.find(p=>p.kind===4 && wx>=p.left && wx<=p.right);
  const floor=bed?bed.y0+(bed.y1-bed.y0)*(wx-bed.left)/(bed.right-bed.left):Infinity;
  const y=mix(19-14*fold,-10-8*kick,travel)-6*descent*travel;
  return {x,y:Math.min(floor-state.floorY-4,y),
    pitch:mix(.30+.24*fold,1.05-.34*kick,travel)};
}
