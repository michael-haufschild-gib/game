import { box,line,oval } from "../../../scenery/kit/contact-surfaces.js";

// Tangents to the driver's rim and the loose belt's eye on its chosen shaft.
// In the reverse purchase opposite faces of the lower rim take the two runs.
const driver=[527,302], radius=8;
export function beltRuns(belt,forward){
  const dx=belt.x-driver[0],dy=belt.y-driver[1],length=Math.hypot(dx,dy);
  if(length<radius*2)return [
    [[driver[0]-radius,driver[1]],[belt.x-12,belt.y+12],[belt.x-3,belt.y]],
    [[driver[0]+radius,driver[1]],[belt.x+12,belt.y+12],[belt.x+3,belt.y]]];
  const side=forward?1:-1,cos=dx/length,sin=dy/length;
  const along=radius*(1-side)/length,across=Math.sqrt(1-along*along);
  return [-1,1].map(front=>{
    const nx=cos*along-sin*across*front,ny=sin*along+cos*across*front;
    return [[driver[0]+radius*nx,driver[1]+radius*ny],
      [belt.x+side*radius*nx,belt.y+side*radius*ny]];
  });
}
export function leatherDistance(q,belt,forward){
  const [back,front]=beltRuns(belt,forward);
  return Math.min(line(q,back,4.6),line(q,front,5.3));
}
export function windingCord(hand){
  return [[hand.x-11,hand.y],[hand.x-11,302],[hand.x+3,302],[hand.x+8,hand.y]];
}
export function foregroundBelt(state,props,x,y){
  const belt=props[3];
  return state.scene===13 && belt?.visible && belt.interactive &&
    leatherDistance([x,y],belt,Boolean(state.seatShadowX))===0?belt:null;
}
export function cylinderDistance(q,belt,forward,hand){
  if(belt.interactive && leatherDistance(q,belt,forward)===0)return Infinity;
  return Math.min(box(q,527,284,570,329),oval(q,527,306,6.2,24),oval(q,570,306,6.2,24),
    line(q,windingCord(hand),1.55),oval(q,hand.x-2,hand.y-4,8,8));
}
