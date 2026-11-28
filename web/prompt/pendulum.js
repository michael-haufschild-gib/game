// A freely hung candle keeps the direction of gravity when its carrier turns.
// Horizontal acceleration of the bail, measured in stage units/s², excites it.
export function carriedSwing(motion,state,pivot) {
  const x=state.actorWorldX+pivot[0]*state.facing;
  const prev=motion.lamp;
  const dt=state.dt;
  if(!prev || !dt || Math.abs(x-prev.x)>40 || state.time-prev.at>.25) {
    motion.lamp={x,at:state.time,vx:state.locomotion.vx,angle:0,rate:0};
    return 0;
  }
  const vx=(x-prev.x)/dt;
  const filtered=prev.vx+(vx-prev.vx)*(1-Math.exp(-dt*12));
  const acceleration=Math.max(-480,Math.min(480,(filtered-prev.vx)/dt));
  let {angle,rate}=prev;
  const n=Math.ceil(dt*120),h=dt/n;
  for(let i=0;i<n;i++) {
    rate+=h*(acceleration*.037-48*Math.sin(angle)-5.5*rate);
    angle+=h*rate;
  }
  motion.lamp={x,at:state.time,vx:filtered,angle,rate};
  return state.facing*angle*(state.reducedMotion ? .18 : 1);
}

function heldToPort(state,action) {
  if(!action || action.phase==="approach")return false;
  const kind=state.props?.[action.propId]?.kind;
  return kind===2301 || kind===2302 || (action.room===61 && action.propId===8);
}
export function carryRig(state,body,motion) {
  const action=state.action,hooked=Boolean(action) || body.mode>=3;
  const given=action?.phase==="offer" && action.load<.45;
  const atPress=heldToPort(state,action);
  const hip=[body.hip[0]+7,body.hip[1]+1];
  const wrist=[body.shoulder[0]+16,body.shoulder[1]+21];
  if(given || atPress) {
    wrist[0]=(action.handWorldX-state.actorWorldX)*state.facing;
    wrist[1]=action.handY-state.floorY;
  }
  const inHand=given || atPress || !hooked;
  const point=inHand?wrist:hip;
  return {point,inHand,angle:carriedSwing(motion,state,point),hooded:body.mode===7};
}
