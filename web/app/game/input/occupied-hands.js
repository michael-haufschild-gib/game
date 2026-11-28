import { bodyPose } from "../../cast/company/gait.js";
import { bearing,bodyMode,canWork,needsBrace } from "./work-stance.js";

function beltPoint(trail,mode) {
  const vertical=mode===7?26:37;
  return {beltWorldX:trail.x-trail.facing*5,beltY:trail.feet-vertical};
}

function workingReach(pose,stage,mode) {
  const trail=stage.trail;
  const locomotion=trail.locomotion();
  const body=bodyPose({floorY:trail.feet,facing:pose.facing,locomotion,action:pose},{moving:0,distance:0,sitting:0});
  const x=trail.x+pose.facing*(body.shoulder[0]+1),y=trail.feet+body.shoulder[1]+1;
  const vx=pose.handWorldX-x,vy=pose.handY-y;
  const span=Math.hypot(vx,vy),scale=37/Math.max(37,span);
  pose.handWorldX=x+scale*vx;
  pose.handY=y+scale*vy;
  // A swimmer or climber can extend a light hook with one hand while the
  // other strokes or holds a rung. The iron tip, rather than flesh, reaches.
  if(span>38 && mode>=5 && mode<=7 && pose.tool==="hand")pose.tool="hook";
}

function secureLoad(action,stage,pose,mode,grounded) {
  Object.assign(pose,beltPoint(stage.trail,mode));
  // The lead has a cast eye above its binding. Long timber is slung at
  // its balance point, the same place the hand originally grasped it.
  pose.contactWorldX=pose.gripWorldX-(action.kind===0 ? .5 : 0);
  pose.contactY=pose.gripY-(action.kind===0 ? 13.7 : 0);
  pose.tool=action.line?(grounded?"haul-line":"belay"):"belt";
  if(action.line && grounded) {
    pose.handWorldX=stage.trail.x+pose.facing*15;
    pose.handY=stage.trail.feet-61;
  }
}

function available(action,clipped) {
  if(action.phase==="approach" || action.detached || clipped || !canWork(action))return 0;
  return 1+Number(needsBrace(action));
}
export function occupyHands(action,stage,pose) {
  const mode=bodyMode(action),grounded=bearing(mode) && canWork(action);
  const clipped=action.held && action.mode==="carry" && [3,4,5,6].includes(mode);
  pose.hands=available(action,clipped);
  if(action.detached)pose.contacted=false;
  if(!grounded)pose.facing=stage.trail.facing;
  if(action.line || clipped)secureLoad(action,stage,pose,mode,grounded);
  else if(!pose.hands)pose.tool="hand";
  if(pose.hands && !grounded)workingReach(pose,stage,mode);
  return pose;
}
