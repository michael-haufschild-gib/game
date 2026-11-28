import { getDevice } from "../../web/app/engine/gpu/device.js";
import { decodePlate,platePath } from "../../web/app/scenery/plates/places.js";
import { maskPair } from "../../web/app/scenery/upstage/masks.js";
import { millCompany } from "../../web/app/scenery/upstage/mill.js";
import { propsOf,readMachine } from "../../web/app/game/journey/machine.js";
import { canvasRenderer } from "../../web/app/game/compose/canvas-stage.js";
import { difference,rig,sheet,waterState } from "./stage-probe.mjs";

const origin=29*960;
const center=origin+480;

function pressure(w) {
  w.river_press(origin+495,68,42);
  w.river_press(origin+505,115,38);
  for(let i=0;i<16;i++)w.river_tick(1/60);
}

async function compareWater(w,stage,state,shift=0) {
  const still=await stage.paint(state,center);
  w.surface_disturb_at(origin+499,62,40);
  w.surface_disturb(origin+495,18);
  for(let i=0;i<12;i++)w.surface_tick(1/60);
  const nearWake=await stage.paint(state,center);
  pressure(w);
  const farWake=await stage.paint(state,center);
  const stream=[476-shift,373,542-shift,414],masonry=[420-shift,421,574-shift,456];
  return {
    isolated:difference(still,nearWake,...stream),
    stream:difference(nearWake,farWake,...stream),
    masonry:difference(nearWake,farWake,...masonry),
    front:difference(still,nearWake,445-shift,475,548-shift,522),
  };
}

async function fallbackWater(w,wall,state) {
  const shift=113;
  w.surface_reset();w.surface_follow(center);
  w.river_reset();w.river_follow(center);
  const canvas=sheet({alpha:false,willReadFrequently:true}),empty=sheet();
  const pixels=canvas.getContext("2d");
  const view={center:center+shift,w:960,h:540,y:0};
  const stage=canvasRenderer(canvas,wall,{plane:empty,flies:empty,upstage:{active:false}});
  const waves=new Float32Array(w.memory.buffer,w.surface_profile(),w.surface_count());
  const setting={index:29,plates:[wall,wall]};
  const paint=()=>{
    stage.draw(view,{...state,surface:waves},setting);
    return pixels.getImageData(0,0,960,540).data;
  };
  try { return await compareWater(w,{paint},state,shift); }
  finally { stage.close(); }
}

async function wheelEvidence(w,stage,state) {
  const wing=sheet({willReadFrequently:true}),ctx=wing.getContext("2d");
  const mill=millCompany();
  const room=()=>({...readMachine(w),props:propsOf(w),time:0,reducedMotion:true});
  function print() {
    ctx.clearRect(0,0,960,540);mill(ctx,room());stage.setRear(wing);
  }
  print();
  const deadline=performance.now()+4000;
  while(!ctx.getImageData(225,306,1,1).data[3] && performance.now()<deadline) {
    await new Promise(requestAnimationFrame);print();
    if(ctx.getImageData(190,270,72,75).data.some((c,i)=>i%4===3 && c>120))break;
  }
  const shot=()=>stage.paint({...state,hasUpstage:true},center);
  const before=await shot();
  for(let i=0;i<48;i++)w.step(1/60);
  print();const one=await shot();
  w.grab(0);w.drag_to(435.5,366);w.release();
  w.grab(1);w.drag_to(w.prop(6,1),w.prop(6,2));w.release();
  for(let i=0;i<72;i++)w.step(1/60);
  print();const two=await shot();
  return {first:difference(before,one,184,265,269,349),still:difference(before,one,739,323,802,387),
    second:difference(one,two,739,323,802,387)};
}

export async function probeRiver() {
  const device=await getDevice();
  const {w}=await waterState();
  w.visit(29);w.surface_follow(center);w.river_reset();w.river_follow(center);
  const apertures=maskPair();apertures.update(29);
  const wall=await decodePlate(platePath(29)),cast=sheet();
  cast.getContext("2d").clearRect(0,0,cast.width,cast.height);
  const stage=await rig(device,{wall,cast,mask:apertures.image});
  const field=new Float32Array(w.memory.buffer,w.surface_field(),w.surface_count()*w.surface_rows());
  const river=new Float32Array(w.memory.buffer,w.river_field(),w.surface_count()*w.surface_rows());
  const state={scene:29,origin,time:0,reducedMotion:true,water:0,surfaceOrigin:origin,riverOrigin:origin,
    surfaceField:field,riverField:river};
  try {
    const water=await compareWater(w,stage,state);
    const wheels=await wheelEvidence(w,stage,state);
    const fallback=await fallbackWater(w,wall,state);
    return {water,wheels,fallback};
  } finally {stage.close();device.destroy();}
}
