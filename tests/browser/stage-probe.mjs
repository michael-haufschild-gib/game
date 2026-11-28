import { getDevice } from "../../web/app/engine/gpu/device.js";
import { qualityFor } from "../../web/app/engine/core/governor.js";
import { clearLook, offscreenStage } from "../../web/app/engine/testing/offscreen.js";
import { stageEffects } from "../../web/app/game/compose/stage-effects.js";
import { stageFrames } from "../../web/app/game/compose/stage-frame.js";
import { collectWicks,finishWicks } from "../../web/app/engine/wicks.js";
import { theatreLamp } from "../../web/app/scenery/fittings/footlight.js";
import { engraving } from "../../web/app/scenery/kit/material.js";

const width=960,height=540;
export function sheet(settings) {
  const el=document.createElement("canvas");
  el.width=width;el.height=height;
  el.getContext("2d",settings);
  return el;
}
function paintings() {
  const wall=sheet(),cast=sheet();
  cast.getContext("2d").clearRect(0,0,width,height);
  const ctx=wall.getContext("2d");
  ctx.fillStyle="#a09882";ctx.fillRect(0,0,width,height);
  for(let y=350;y<463;y+=6){
    ctx.fillStyle=(y%12===2)?"#d8d0b2":"#40443f";ctx.fillRect(0,y,width,3);
  }
  return {wall,cast};
}
function sample(pixels,x,y) {return pixels[4*(y*width+x)];}
function luminance(pixels,x,y) {
  let sum=0;
  for(let dx=-2;dx<=2;dx++)for(let dy=-2;dy<=2;dy++)sum+=sample(pixels,x+dx,y+dy);
  return sum/25;
}
export function difference(a,b,x0,y0,x1,y1) {
  let sum=0;
  for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)sum+=Math.abs(sample(a,x,y)-sample(b,x,y));
  return sum/((x1-x0)*(y1-y0));
}

// The working stage as the probes see it: a reference wall for both plates,
// a company plane, performers, a near wing, the rear planes and a river mask,
// rendered by the real engine and every registered effect with a clear look.
function surface(source) {
  const canvas = sheet(), plane = { image: canvas, revision: 0, damage: [0, 0, width, height] };
  const draw = (image) => {
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(image, 0, 0, width, height);
    plane.revision++;
  };
  draw(source);
  return { plane, draw };
}
const copy = (image) => { const canvas = sheet(); canvas.getContext("2d").drawImage(image, 0, 0, width, height); return canvas; };

export async function rig(device, media, { look = clearLook } = {}) {
  const [front, bodies, rear, recess, gas] = [media.cast, media.cast, media.cast, media.recess ?? media.cast, media.firelight ?? media.cast].map(surface);
  const mask = copy(media.mask ?? media.cast);
  const stage = { plane: media.cast, people: bodies.plane.image, flies: front.plane, upstage: rear.plane,
    recess: recess.plane, firelight: gas.plane, masks: { image: mask, update: () => false } };
  const describe = stageFrames(stage), quality = qualityFor(1, false);
  const theatre = await offscreenStage(device, { stage, effects: stageEffects, width, height });
  let wall = copy(media.wall);
  return {
    theatre,
    setWall(source) { wall = copy(source); },
    setFront: front.draw,
    setPeople: bodies.draw,
    setRear: rear.draw,
    setRecess: recess.draw,
    setFirelight: gas.draw,
    // adjust(data, block) may change the packed World block, by field name.
    async paint(state, center = 480, adjust) {
      const view = { center, x: center - width / 2, w: width, h: height, y: 0 };
      const setting = { index: state.scene, plates: [wall, wall], daylight: [0, 0], width };
      const frame = describe(view, state, setting, { quality, seed: 0 });
      Object.assign(frame, { mood: look, adjust });
      return theatre.render(frame);
    },
    close() { theatre.close(); },
  };
}
function flyCenter(pixels) {
  const row=70,seen=[];
  for(let x=0;x<width;x++){
    const i=4*(row*width+x);
    if(pixels[i+1]>pixels[i]*2.2)seen.push(x);
  }
  return (seen[0]+seen.at(-1))*.5;
}

async function advanceLens(stage,state) {
  const source=sheet(),paint=source.getContext("2d");
  paint.fillStyle="#18e7bf";paint.fillRect(0,0,width,height);
  stage.setFront(source);
  const near=flyCenter(await stage.paint(state,250));
  const far=flyCenter(await stage.paint(state,350));
  return near-far;
}
export async function waterState(){
  const response=await fetch(new URL("../../web/game.wasm",import.meta.url));
  const {instance}=await WebAssembly.instantiate(await response.arrayBuffer());
  const w=instance.exports;w.surface_reset();
  return {w,field:new Float32Array(w.memory.buffer,w.surface_field(),w.surface_count()*w.surface_rows())};
}
function placeSource(ctx,state,lamp) {
  collectWicks(ctx,state,0);
  ctx.save();
  ctx.translate(lamp.x,lamp.y);
  theatreLamp(ctx,state,lamp,engraving(ctx));
  ctx.restore();
  finishWicks(ctx);
}
async function shadeMachine(stage,media,state,source,lamp) {
  const board=media.cast.getContext("2d");
  board.fillStyle="#a09882";board.fillRect(383,289,75,49);
  lamp.x=236;placeSource(source,state,lamp);
  const bare=await stage.paint(state);
  const body=sheet(),ink=body.getContext("2d");
  ink.fillStyle="#443933";ink.fillRect(388,290,21,50);
  board.drawImage(body,0,0);stage.setPeople(body);
  const blocked=await stage.paint(state);
  lamp.x=536;placeSource(source,state,lamp);
  const moved=await stage.paint(state);
  return [bare,blocked,moved].map(p=>luminance(p,418,310));
}
export async function probeStage() {
  const device=await getDevice(), media=paintings();
  const stage=await rig(device,media);
  try {
    const {w,field}=await waterState();
    const lamp={kind:4,x:236,y:325,visible:true};
    const state={scene:0,origin:0,time:0,reducedMotion:true,water:0,surfaceField:field};
    const source=sheet().getContext("2d");
    placeSource(source,state,lamp);
    const bare=await stage.paint(state);
    const ink=media.cast.getContext("2d");ink.fillStyle="#443933";ink.fillRect(388,290,24,50);
    const left=await stage.paint(state);
    lamp.x=536;
    placeSource(source,state,lamp);
    const right=await stage.paint(state);
    ink.clearRect(0,0,width,height);
    const otherBare=await stage.paint(state);
    w.surface_disturb_at(499,60,58);
    for(let n=0;n<14;n++)w.surface_tick(1/60);
    const wet=await stage.paint(state);
    const gear=await shadeMachine(stage,media,state,source,lamp);
    return {
      downstage:[luminance(bare,435,310),luminance(left,435,310),luminance(right,435,310)],
      upstage:[luminance(otherBare,365,310),luminance(right,365,310),luminance(left,365,310)],
      dry:difference(otherBare,wet,420,290,580,355),water:difference(otherBare,wet,420,472,580,521),
      flyTravel:await advanceLens(stage,state),
      gear,
    };
  } finally {stage.close();device.destroy();}
}
