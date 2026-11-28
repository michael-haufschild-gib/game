import { matingReceiver } from "../../scenery/kit/mating.js";
import { propAt,propsOf } from "./machine.js";
import { supperMouth } from "../../arcs/supper/hit-shapes.js";
const receivers=new Map([[2001,[2002,2003]],[2400,[2401,2402]],[2403,[2404,2405]],
  [2408,[2409,2410]],[2503,[2504]],[4005,[4006]]]);

function accepts(scene,id,target) {
  if(scene===4 && id===0)return target===7 || target===8;
  return scene===3 ? id<2 && (target===5 || target===6) : matingReceiver(scene,id,target);
}
// Releasing a finger on a named shoe offers that shoe to the current timber.
// A release elsewhere preserves the offset of the point actually picked up.
// The station owns insertion, occupied seats and all of its load constraints.
export function offeredSocket(io,x,y,radius) {
  if(io.selected<0)return null;
  if(io.room===17 && io.action.kind===1221){
    const pot=propsOf(io.wasm).find(p=>p.kind===1205 && p.visible);
    return pot?supperMouth(pot,x,y):null;
  }
  return nearestSeat(io,x,y,radius);
}
function nearestSeat(io,x,y,radius) {
  const id=io.selected;
  const seats=receivers.get(io.action.kind);
  let best=null,distance=radius;
  for(let target=0;target<io.wasm.count();target++) {
    if(!seats && !accepts(io.room,id,target))continue;
    const seat=propAt(io.wasm,target);
    if(seats && !seats.includes(seat.kind))continue;
    const d=Math.hypot(x-seat.x,y-seat.y);
    if(seat.visible && d<=distance) {best=seat;distance=d;}
  }
  return best;
}
