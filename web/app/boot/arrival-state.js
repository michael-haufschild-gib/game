import { machineSave } from "../game/journey/checkpoint.js";

export const journeyKey="ninth-bell.journey";

export function entryFor(search) {
  const values=new URLSearchParams(search).getAll("circle");
  if(values.length!==1 || !/^[1-9]$/u.test(values[0]))return {key:journeyKey,scene:null};
  const circle=Number(values[0]);
  return {key:"ninth-bell.playtest.circle."+circle,scene:7*(circle-1)};
}

export function entryRecord(wasm,entry,prior) {
  if(entry.scene===null || prior?.started===true)return prior;
  if(!wasm.visit(entry.scene))throw new Error("The selected circle is unavailable in this edition.");
  return {version:1,started:true,scene:entry.scene,machine:machineSave(wasm),actorX:253};
}

export function readStored(key) {
  try {return JSON.parse(localStorage.getItem(key));}
  catch {return null;}
}

// Only native restore can validate a checkpoint. This index brings the likely
// backcloth in while Wasm checks past crossings and the actor's footing.
export function expectedRoom(saved) {
  if(saved?.started!==true || ![1,2].includes(saved.version))return 0;
  const scene=saved.version===1?saved.scene:Math.floor(saved.actorWorldX/960);
  return Number.isInteger(scene) && scene>=0 && scene<=63 ? scene : 0;
}
