import { practical } from "../../../engine/wicks.js";
import { chapelOptic } from "../chapel-stock/geometry.js";

export function registerReadingLamp(c,s){
  const hood=s.props[3],wick=s.props[7];
  if(!wick || !hood)return;
  // A small naked wick leaks heat under the brass. The wide reflector directs
  // the rest of its light through a slit which Mara can tip with the handle.
  practical(c,wick.x,wick.y,{radius:48,power:.22,tint:1,heat:1});
  practical(c,wick.x,wick.y,{radius:490,power:2.9,tint:.76,heat:0,
    width:2.4,height:3.2,optics:"reading-hood"});
}

export function readingAperture(room){
  const {angle}=chapelOptic(room);
  return {slope:Math.tan(angle),transmission:room.chapelAir?.transmission,
    overlap:room.chapelOpening??0,spot:room.chapelSpot??-1};
}
