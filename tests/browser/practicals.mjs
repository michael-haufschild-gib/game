import { createStage } from "../../web/app/game/compose/scene.js";
import { machineSave } from "../../web/app/game/journey/checkpoint.js";
import { createJourney } from "../../web/app/game/journey/journey.js";
import { lightsInView } from "../../web/app/lighting/incident.js";
import { lightCount } from "../../web/app/engine/stage/world.js";
import { houseFixtures } from "../../web/app/lighting/architecture.js";

function readWing(journey,stage,center) {
  journey.trail.pan(center);
  const snapshot=journey.snapshot(960);
  const state={...snapshot,dt:1/32,time:10,reducedMotion:true,renderer:"WebGPU"};
  stage.paint(state,{center:state.cameraX});
  return {rooms:state.locations,sources:lightsInView(state,state.cameraX-480)};
}

// A recorded practical is ten stage-space numbers, optionally followed by the
// name of the aperture that shapes its beam (engine/wicks.js practical(), read
// back by position in lighting/incident.js fromFitting()). Only that eleventh
// field may be a name.
const APERTURE=10;
const sameField=(x,y,i)=>i===APERTURE && typeof x==="string"?x===y:Number.isFinite(x) && Math.abs(x-y)<=.001;

function checkStayedOnWick(before,after,scene) {
  if(before.length!==after.length)throw Error("Camera changed the number of working lamps in room "+scene);
  for(const [index,record] of before.entries()) {
    const later=after[index];
    if(record.length!==later.length || !record.every((x,i)=>sameField(x,later[i],i))) {
      throw Error("Camera pulled light away from the fixture in room "+scene+": "+JSON.stringify({record,later}));
    }
  }
}

export async function examinePracticals() {
  const response=await fetch(new URL("../../web/game.wasm",import.meta.url));
  const {instance}=await WebAssembly.instantiate(await response.arrayBuffer());
  const w=instance.exports;
  const stage=await createStage(w);
  const counts=[];
  let peak=0,total=0;
  for(let scene=0;scene<w.scene_count();scene++) {
    w.visit(scene);
    const journey=createJourney(w,{version:1,started:true,scene,machine:machineSave(w),actorX:480},()=>{});
    const start=scene*960;
    const frames=[480,710,922].map(x=>readWing(journey,stage,start+x));
    const [first]=frames;
    const at=f=>f.rooms.find(r=>r.scene===scene).practicals;
    const measured=at(first);
    counts.push(measured.length);
    total+=measured.length;
    for(const frame of frames) {
      const number=frame.rooms.reduce((sum,r)=>sum+houseFixtures(r).length+r.practicals.length,0);
      peak=Math.max(peak,number);
      if(number>lightCount || number!==frame.sources.length)throw Error("A visible lamp was dropped at room "+scene);
      checkStayedOnWick(measured,at(frame),scene);
    }
  }
  return {counts,peak,total};
}
