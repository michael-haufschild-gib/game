import { movingFloor } from "./rides.js";

export const landingRoom=scene=>scene===2 || scene===4;
function available(j) {
  if(!landingRoom(j.scene) || j.solved || j.input.selected!==-1)return null;
  return movingFloor(j.wasm,j.scene);
}
// Asking Mara to go on makes her take the raised crossing, including when
// she is on the far side of it looking back from the chain.
export function onFoot(j,x,y) {
  const d=available(j);
  if(!d || x<d.left || j.trail.gate<d.right)return false;
  const middle=(d.left+d.right)*.5;
  j.trail.walk(middle,(d.y0+d.y1)*.5);
  if(!j.wasm.actor_board(j.scene,middle))return false;
  j.landingWalk={scene:j.scene,x,y};
  return true;
}
// Without a request Mara only takes a landing she is already standing in.
function unasked(j,go) {
  return !go && (!landingRoom(j.scene) || j.trail.supportScene!==j.scene);
}
// Her boots must be on the landing's own ledge, clear of both of its ends.
function offLedge(body,d,scene) {
  if(body.supportScene!==scene || body.x<d.left+3 || body.x>d.right-3)return true;
  const ledge=d.y0+(d.y1-d.y0)*(body.x-d.left)/(d.right-d.left);
  return Math.abs(ledge-body.feet)>1.2;
}
export function takeLanding(j) {
  const go=j.landingWalk;
  if(unasked(j,go))return;
  const d=available(j);
  if(!d || (go && go.scene!==j.scene)){j.landingWalk=null;return;}
  const body=j.trail;
  if(offLedge(body,d,j.scene))return;
  j.rooms.select(j.scene);
  j.wasm.inspect(6);
  if(!j.checkSolved(j.scene))return;
  j.landingWalk=null;
  j.continueFrom=null;
  if(go)body.walk(go.x,go.y);
}
