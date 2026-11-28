import { machineSave } from "../../web/app/game/journey/checkpoint.js";
import { createJourney } from "../../web/app/game/journey/journey.js";
import { createCompany } from "../../web/app/cast/company/company.js";
import { performerPlane } from "../../web/app/engine/performers.js";
import { sheet,waterState } from "./stage-probe.mjs";

// Mara is on the Plate Floor. Silvio is still in the entrance of the
// preceding room, which is painted before the lamp in her fingers.
const join=50*960;
function paintGuide(room,held){
  const rooms=room.locations.map(r=>({...r,promptBearer:held?r.promptBearer:null}));
  const frame={...room,locations:rooms,renderer:"Canvas 2D",reducedMotion:true,time:0,dt:0};
  const paper=sheet(),c=paper.getContext("2d");
  performerPlane(c).begin(false);
  return company=>{
    company.prepare(frame);
    const guide=rooms.find(r=>r.companion);
    if(!guide || guide.scene!==49)throw Error("Silvio must be in the preceding wing");
    c.translate(guide.origin-join+480,0);
    company.draw(c,{...frame,...guide});
    const {x,feetY}=guide.companion;
    return c.getImageData(Math.round(x+guide.origin-join+450),Math.round(feetY)-105,62,100).data;
  };
}
export async function crossSeamCandle(){
  const {w}=await waterState();
  w.visit(50);
  const play=createJourney(w,{version:1,started:true,scene:50,machine:machineSave(w),actorX:33},()=>{});
  w.guide_reset(join-35,play.trail.gate);play.trail.pan(join);
  const state=play.snapshot(960),company=await createCompany();
  if(!state.locations.some(r=>r.scene===50&&r.promptBearer==="mara"))throw Error("Mara must hold the candle");
  const dark=paintGuide(state,false)(company),lit=paintGuide(state,true)(company);
  let changed=0,difference=0,alpha=0;
  for(let i=0;i<dark.length;i+=4) {
    const delta=Math.abs(lit[i]-dark[i])+Math.abs(lit[i+1]-dark[i+1])+Math.abs(lit[i+2]-dark[i+2]);
    if(delta>=4)changed++;
    alpha=Math.max(alpha,Math.abs(lit[i+3]-dark[i+3]));
    difference+=delta;
  }
  return {changed,difference,alpha};
}
