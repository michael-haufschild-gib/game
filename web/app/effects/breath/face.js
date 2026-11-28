import { absoluteX } from "../../cast/company/gait/ground.js";

export function headMount(state,body){
  const [x,y]=body.chest??body.shoulder;
  const look=(state.action ? .16 : -.055)+(state.readingSole??0)*.39-.19*body.peering;
  return {neck:[x+2.9,y-3.6],angle:body.lean*.40+look+(body.witnessLook??0)};
}

export function livingMouth(state,body){
  if(!state.witnessMara)return null;
  const {neck,angle}=headMount(state,body);
  // The meeting of the lips is (397,263) on Mara's detached head.
  // Its neck pivot is (229,394), and this piece is worn at .058 scale.
  const dx=168*.058,dy=-131*.058,c=Math.cos(angle),s=Math.sin(angle);
  const facing=state.facing??1;
  const x=absoluteX(state)+(neck[0]+dx*c-dy*s)*facing;
  const y=state.floorY+neck[1]+dx*s+dy*c;
  const water=state.locomotion?.localWaterline??state.locomotion?.waterline;
  return {x,y,nx:c*facing,ny:s,submerged:body.mode===7 && Number.isFinite(water) && y>=water};
}
