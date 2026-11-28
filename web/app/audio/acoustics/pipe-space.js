import { bodyPose } from "../../cast/company/gait.js";
import { followGrip } from "../../cast/company/gait/work.js";

export function receivingLip(event,state){
  if(!Number.isFinite(event.worldX))return null;
  if(Number.isFinite(event.worldY) && event.worldY>0 && (event.port===0 || event.port===1))
    return {x:event.worldX+2,y:event.worldY,blue:event.port===0};
  // An older Wasm build only identifies the receiver by its actual world x.
  const room=state?.scene===event.area?state:state?.locations?.find(r=>r.scene===event.area);
  const lip=room?.props.find(p=>(p.kind===1001 || p.kind===1002) && room.origin+p.x===event.worldX);
  return lip?{x:event.worldX+2,y:lip.y,blue:lip.kind===1001}:null;
}

export function listeningEar(s){
  const motion=s.locomotion;
  const sill=s.drama?.resting && s.drama.players.find(p=>p.role==="sill");
  const sitting=Number(Boolean(sill && !s.action && Math.abs(s.actorX-sill.x)<49 && motion?.mode===0));
  const gait={distance:motion?.walked??0,moving:Math.min(1,Math.abs(motion?.vx??0)/76),sitting};
  const body=bodyPose(s,gait);
  followGrip(s,body);
  const [sx,sy]=body.shoulder;
  return [s.actorWorldX+(sx+2.9)*s.facing,s.floorY+sy-14.5];
}

// The two mouths point stage right. Near the wool cup Mara hears the vibrating skin.
// At the back of the room its low spill remains, while the larger brass flare
// carries its upper partials and excites the wall. Panning only places that result.
export function pipeTransfer(lip,ear){
  const dx=ear[0]-lip.x,dy=ear[1]-lip.y,r=Math.hypot(dx,dy);
  const outward=dx/Math.max(r,8);
  const forward=.5+.5*outward;
  const near=1/Math.hypot(1,r/(lip.blue?32:145));
  const colour=lip.blue?510+1560*near:1120+1580*near;
  return {gain:near*(lip.blue?.90:.96),pan:-.84*Math.tanh(dx/106),
    cutoff:colour*(.74+.26*forward),send:lip.blue?.027:.19};
}
