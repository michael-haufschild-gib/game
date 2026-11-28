import { houseProjection } from "../../web/app/game/compose/projection.js";
import { machineSave } from "../../web/app/game/journey/checkpoint.js";
import { createJourney } from "../../web/app/game/journey/journey.js";
import { createStage } from "../../web/app/game/compose/scene.js";
import { decodePlate,platePath } from "../../web/app/scenery/plates/places.js";

const scene=43,origin=scene*960;
const view={center:origin+480,x:origin,y:0,w:960,h:540,scale:1};
const belongsToLantern=lamp=>Math.abs(lamp[2]-132)<.01 && Math.abs(lamp[3]-.76)<.01;
function wallReading(lit,dark,x,y) {
  let sum=0,pixels=0;
  for(let dy=-45;dy<0;dy++)for(let dx=-45;dx<=45;dx++) {
    const i=4*(960*(Math.round(y)+dy)+Math.round(x)+dx);
    const delta=(lit[i]-dark[i])*.2126+(lit[i+1]-dark[i+1])*.7152+(lit[i+2]-dark[i+2])*.0722;
    sum+=delta;if(delta>2)pixels++;
  }
  return {mean:sum/(45*91),pixels};
}
async function exposure(renderer,plate,state) {
  renderer.draw(view,state,{index:scene,plates:[plate,plate],daylight:[0,0]});
  const image=await createImageBitmap(renderer.canvas);
  const film=document.createElement("canvas");film.width=960;film.height=540;
  const ctx=film.getContext("2d");ctx.drawImage(image,0,0);image.close();
  return ctx.getImageData(0,0,960,540).data;
}
async function compare(renderer,plate,stage,journey) {
  journey.trail.pan(view.center);
  const state={...journey.snapshot(960),time:5,dt:0,reducedMotion:true,renderer:renderer.mode};
  stage.paint(state,view);
  const lamps=state.locations.flatMap(r=>r.practicals.filter(belongsToLantern));
  if(lamps.length!==1)throw Error("Expected one candle in Mara's hand, found "+lamps.length);
  const lit=await exposure(renderer,plate,state);
  for(const room of state.locations)room.practicals=room.practicals.filter(p=>!belongsToLantern(p));
  const dark=await exposure(renderer,plate,state);
  return {lit,dark,lamp:lamps[0],foot:journey.trail.x-origin};
}
export async function promptPhotometry() {
  const response=await fetch(new URL("../../web/game.wasm",import.meta.url));
  const {instance}=await WebAssembly.instantiate(await response.arrayBuffer()),w=instance.exports;
  w.visit(scene);
  const journey=createJourney(w,{version:1,started:true,scene,machine:machineSave(w),actorX:229},()=>{});
  const [stage,plate]=await Promise.all([createStage(w),decodePlate(platePath(scene))]);
  const renderer=await houseProjection(document.createElement("div"),plate,stage);
  try {
    renderer.canvas.width=960;renderer.canvas.height=540;
    const first=await compare(renderer,plate,stage,journey);
    journey.walk(origin+539,423);
    for(let i=0;i<2400 && Math.abs(journey.trail.x-origin-539)>2;i++)journey.tick(1/60);
    const last=await compare(renderer,plate,stage,journey);
    return {renderer:renderer.mode,first:first.lamp,last:last.lamp,footTravel:last.foot-first.foot,
      firstWall:wallReading(first.lit,first.dark,...first.lamp),lastWall:wallReading(last.lit,last.dark,...last.lamp),
      leftBehind:wallReading(last.lit,last.dark,...first.lamp)};
  } finally {renderer.dispose();}
}
