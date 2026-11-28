import { approach } from "./contact.js";
import { floorHeight,supportAt } from "../journey/ground.js";
import { handhold } from "./handholds.js";
import { ROOM } from "../journey/trail.js";
import { bodyMode,canWork,needsBrace } from "./work-stance.js";

function moveLoad(action,x,y) {
  action.drive={x,y};
  action.io.wasm.drag_to(x,y);
}

function underLoad(action,x) {
  const trail=action.io.stage.trail;
  const world=action.room*ROOM+x;
  const span=supportAt(trail,world);
  return trail.soleHeight?.(world)??(span ? floorHeight(span,world):trail.feet);
}

function settledLoad(action,prop,dt) {
  action.line??={speed:0};
  action.line.speed=Math.min(124,action.line.speed+dt*235);
  const support=underLoad(action,prop.x)-9;
  // The hemp pays out down to the support. Horizontal movement needs a pull.
  const y=approach(prop.y,Math.max(prop.y,support),action.line.speed*dt);
  moveLoad(action,prop.x,y);
}

function recoverLoad(action,prop,dt) {
  const {trail}=action.io.stage;
  trail.stop();
  action.work+=dt;
  const grip=handhold(action.room,prop);
  const x=trail.x-action.room*ROOM+action.facing*14-(grip.x-prop.x);
  const y=trail.feet-48-(grip.y-prop.y);
  const next=approach(prop.x,x,68*dt);
  const ledge=underLoad(action,next)-9;
  // Lift clear of an approaching riser before drawing the iron over it.
  const across=prop.y<=ledge+1 || underLoad(action,prop.x)<=ledge+10;
  const height=approach(prop.y,Math.min(y,ledge),74*dt);
  moveLoad(action,across?next:prop.x,height);
  if(Math.abs(x-prop.x)<2 && Math.abs(y-height)<2)action.line=null;
}

function clipLoad(action,prop,dt) {
  const trail=action.io.stage.trail;
  const at=handhold(action.room,prop);
  const x=trail.x-action.room*ROOM-trail.facing*5;
  const mode=bodyMode(action);
  const y=trail.feet-(mode===7?26:37);
  moveLoad(action,approach(prop.x,x-at.x+prop.x,155*dt),approach(prop.y,y-at.y+prop.y,150*dt));
}

export function transitLoad(action,prop,dt) {
  if(action.mode!=="carry")return false;
  const mode=bodyMode(action);
  if(needsBrace(action)) {
    if(!canWork(action)){settledLoad(action,prop,dt);return true;}
    if(action.line){recoverLoad(action,prop,dt);return true;}
    return false;
  }
  // The swimmer can reach a light wet fitting with the near hand. In a
  // mantle or leap its short cord leaves both hands free for the landing.
  if([3,4,5,6].includes(mode)){clipLoad(action,prop,dt);return true;}
  return false;
}
