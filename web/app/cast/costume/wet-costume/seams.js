import { joint } from "../../company/gait.js";

export const names=["tail","coat","thigh","shin","shoe","thigh","shin","shoe","upper","hand","upper","hand"];
export const cols=3,rows=5,area=cols*rows;
const front={tail:0,coat:1,thigh:2,shin:3,shoe:4,upper:8,hand:9};
const back={tail:0,coat:1,thigh:5,shin:6,shoe:7,upper:10,hand:11};
const hems={mara:[.51,.52,.462,.446,.463],silvio:[.46,.55,.526,.483,.494]};
export function piece(key,far=false){return (far?back:front)[key];}
// Boundary tucked inside the painted cuff edge. The exposed wrist and fingers
// share its source rectangle. Neither takes the wool's dye or its drying time.
export function cuffEdge(role,u){
  const ends=hems[role];
  const pos=Math.min(3.9999,Math.max(0,u)*4),i=Math.floor(pos);
  return ends[i]+(ends[i+1]-ends[i])*(pos-i);
}

export function hinges(body,foot,far){
  const hip=[body.hip[0]+(far?-2.3:1.3),body.hip[1]],ankle=[foot.x,foot.y];
  const bent=joint(hip,ankle,25.5,24,1),mix=foot.kneeBlend??1;
  const knee=foot.knee?bent.map((v,i)=>v+(foot.knee[i]-v)*mix):bent;
  return {hip,knee,ankle};
}
export function hem(body,motion){
  const flutter=motion.moving*(.10+.09*Math.sin(motion.distance*.097));
  return {at:[body.hip[0]+3,body.hip[1]-2],angle:body.lean*.37+flutter,scale:.10,flutter};
}
export function jointMount(p,from,to){
  const dx=to[0]-from[0],dy=to[1]-from[1];
  const sx=p.end[0]-p.pivot[0],sy=p.end[1]-p.pivot[1];
  return {at:from,angle:Math.atan2(dy,dx)-Math.atan2(sy,sx),scale:Math.hypot(dx,dy)/Math.hypot(sx,sy)};
}
export function soleProfile(foot){
  const across=foot.profile??1;
  return Math.abs(across)<.12?.12*(Math.sign(across)||1):across;
}
export function mounts(parts,body,motion,arms){
  const out=[hem(body,motion),jointMount(parts.coat,body.hip,body.shoulder)];
  for(const [i,foot] of body.feet.entries()){
    const {hip,knee,ankle}=hinges(body,foot,i===1);
    out.push(jointMount(parts.thigh,hip,knee),jointMount(parts.shin,knee,ankle),
      {at:ankle,angle:foot.pitch,scale:.05,across:soleProfile(foot)});
  }
  for(const {shoulder,elbow,wrist,rolled} of arms){
    out.push(jointMount(parts.upper,shoulder,elbow),rolled?null:jointMount(parts.hand,elbow,wrist));
  }
  return out;
}
