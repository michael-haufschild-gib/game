import { saveDeposition } from "../../circles/05-wrath/apparatus/deposition.js";
import { readMachine } from "../journey/machine.js";

const workshops=new Map([
  ...[44,45].map(scene=>[scene,"ashwood"]),
  ...[50,53,55,63].map(scene=>[scene,"wicket"]),
  ...[56,57,58,59,60,61,62].map(scene=>[scene,"breakwater"]),
]);

export function pickState(wasm,scene,journey) {
  const s={...readMachine(wasm,scene),scene};
  if(scene>=31 && scene<=34)s.deposition=saveDeposition(wasm);
  if(journey) {
    if(scene===14)s.feastLinen=journey.feastLinen.picture(wasm.prop(0,1));
    const owner=workshops.get(scene);
    if(owner)s[owner]=journey[owner].snapshot(scene);
    if(scene===61 || scene===62)s.daylight=journey.daylight.snapshot(scene);
    s.time=journey.presentation?.time ?? 0;
    s.reducedMotion=journey.presentation?.reducedMotion ?? true;
    s.actorX=journey.trail.x-scene*960;
    s.floorY=journey.floorY;
    s.facing=journey.trail.facing;
  }
  return s;
}
