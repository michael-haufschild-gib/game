import { wing } from "../stage/wings.js";
import { practicalSites } from "../stage/registration-data.js";
import { rawToWorldY } from "../stage/registration.js";
import { openings,neighbours } from "./apertures.js";
import { behindShutter } from "./boxes.js";
import { overcast } from "../rain-gallery/skylight.js";
import { fromFire } from "../hearth/emission.js";

function registered(scene,[x,y,radius,power,source]){
  const centre=rawToWorldY(scene,x,y);
  const [w,h,slope,spread]=source.size;
  const registeredH=(rawToWorldY(scene,x,y+h)-rawToWorldY(scene,x,y-h))*.5;
  return {lamp:[x,centre,radius,power],shape:[w,registeredH,slope*h/registeredH,spread],
    flame:source.tint,heat:source.heat};
}

const fixtures=openings.map((source,scene)=>{
  const [,u,v]=wing(scene);
  const [x,y]=practicalSites.get(scene)??[u*9.6,v*5.4];
  const strength=scene===63?1.35:scene>=56?.55:.95;
  const primary=[x,y,scene===63?510:246,strength,source];
  return [primary,...neighbours.get(scene)??[]].map(record=>registered(scene,record));
});

export function primaryLamp(scene){return fixtures[scene][0].lamp;}

export function houseFixtures(room){
  const permanent=fixtures[room.scene];
  const fixed=room.rainBank?[...permanent,...overcast(room)]:permanent;
  if(room.scene===56 && room.kitchenExtinguished)return fixed.slice(1);
  if(room.scene===0 && room.boxKeepers)return fixed.map((source,i)=>behindShutter(room,i,source));
  if(room.firebox)return [fromFire(room,fixed[0]),...fixed.slice(1)];
  return fixed;
}
