export function movingFloor(wasm,scene,includeShape=false) {
  if(![2,4,11,24,28,30,31,47,55].includes(scene))return null;
  const at=field=>wasm.ride?.(scene,field)??0;
  const type=at(0);
  const n=type===4 && includeShape?wasm.walkway?.(scene,0,0)??0:0;
  const points=n?Array.from({length:n},(_,i)=>[wasm.walkway(scene,i,1),wasm.walkway(scene,i,2)]):undefined;
  return type?{type,points,left:at(1),right:at(2),y0:at(3),y1:at(4),underway:Boolean(at(5))}:null;
}

export function deckAt(trail,x,y,radius) {
  const d=movingFloor(trail.wasm,trail.sceneAt(x));
  if(!d || x<d.left || x>d.right)return null;
  const floor=d.y0+(d.y1-d.y0)*(x-d.left)/(d.right-d.left);
  return Math.abs(floor-y)<=Math.min(20,Math.max(11,radius))?floor:null;
}

export function besideRider(j) {
  const d=movingFloor(j.wasm,j.trail.supportScene);
  if(!d || d.type===4)return null;
  const x=Math.min(d.right-4,Math.max(d.left+4,j.trail.x-22*j.trail.facing));
  const y=d.y0+(d.y1-d.y0)*(x-d.left)/(d.right-d.left);
  return {x,y};
}

// The rudder and traverse wheel travel with the timber under the operator.
// Work the fitting relative to its support while the feet keep their place.
const ABOARD_CONTROLS = new Map([[28,1],[47,3]]);
export function onMountedControl(action) {
  const trail=action.io.stage.trail;
  if(trail.supportScene!==action.room || ABOARD_CONTROLS.get(action.room)!==action.id)return false;
  const mode=action.io.wasm.actor_get(4);
  if(mode>2 && mode!==8)return false;
  trail.stop();
  return true;
}
