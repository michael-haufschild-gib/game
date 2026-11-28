import { joint } from "./gait.js";

const defaultSoles=p=>[[-7-p.stance,-1],[5+p.stance,-1]];

// A crouch carries the pelvis behind the knees. The shoulder can stay under
// a load while the hips travel back and both soles remain in the same place.
export function residentLegs(p){
  const soles=p.soles??defaultSoles(p);
  const lowestHip=Math.min(...soles.map(sole=>sole[1]-8));
  const hipY=Math.min(-28+p.dip,lowestHip);
  const rearward=soles.map(([x,y])=>x+Math.max(0,y-hipY-9)-2);
  const pelvis=Math.min(p.lean*.36,...rearward);
  return soles.map(([x,y,pitch=0],i)=>{
    const hip=[pelvis+(i?2:-3),hipY+i],sole=[x,y+1],up=3.5;
    const ankle=[x+up*Math.sin(pitch),sole[1]-up*Math.cos(pitch)];
    const knee=joint(hip,ankle,16.5,15,1);
    return {hip,knee,ankle,sole,pitch};
  });
}
