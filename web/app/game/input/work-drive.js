import { approach,toolFor } from "./contact.js";
import { handhold } from "./handholds.js";
import { propAt } from "../journey/machine.js";
import { onMountedControl } from "../journey/rides.js";
import { bound,ROOM } from "../journey/trail.js";
import { canWork,noPurchase,walkToWork } from "./work-stance.js";
import { followEndStop } from "./workpiece.js";

function destination(action,prop){
  const stage=action.io.stage;
  const carrying=action.mode==="carry" && Math.abs(action.aim.x-action.drive.x)>3;
  const lower=carrying && toolFor(action.load,action.drive.y,stage.floorY)!=="hand";
  const x=lower?action.drive.x:action.aim.x,y=carrying?stage.floorY-49:action.aim.y;
  const control=handhold(action.room,{...prop,x,y});
  const fixed=action.mode==="turn" && !control.rigged;
  return {x,y,control,fixed,grip:fixed?prop:control};
}

export function directFeet(action,prop) {
  const trail=action.io.stage.trail;
  if(!action.hasAim){
    if(action.lastFoot)trail.walk(action.lastFoot.x,action.lastFoot.y,0,false);
    return;
  }
  const grip=action.mode==="carry"?handhold(action.room,{...prop,...action.aim}):destination(action,prop).grip;
  walkToWork(action,grip.x,grip.y,true);
  if(action.noFooting)noPurchase(action);
}

function applyStroke(action,prop,dest,aboard,dt) {
  const stage=action.io.stage,{x,y,control,fixed}=dest;
  const hand=stage.trail.x-action.room*ROOM+(action.handOffset??action.facing*22);
  const offset=control.x-x;
  const attainable=fixed || aboard ? x:bound(x,hand-offset-4,hand-offset+4);
  const speed=136-48*action.load;
  action.drive.x=approach(action.drive.x,attainable,speed*dt);
  action.drive.y=approach(action.drive.y,y,(95-36*action.load)*dt);
  action.io.wasm.drag_to(action.drive.x,action.drive.y);
  followEndStop(action,prop,propAt(action.io.wasm,action.id));
  action.work+=dt;
}

export function driveTarget(action,prop,dt) {
  const trail=action.io.stage.trail,dest=destination(action,prop);
  const aboard=onMountedControl(action);
  const arrived=aboard || walkToWork(action,dest.grip.x,dest.grip.y,true);
  if(!aboard && action.noFooting){noPurchase(action);return false;}
  if(!canWork(action) || dest.fixed && !arrived)return false;
  action.lastFoot={x:trail.x,y:trail.feet};
  applyStroke(action,prop,dest,aboard,dt);
  return arrived && Math.abs(action.drive.x-action.aim.x)<.035 && Math.abs(action.drive.y-action.aim.y)<.035;
}
