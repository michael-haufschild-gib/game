import { bedExposure,gasPosition,gasRadius,mouthFor } from "./mouths.js";

export function fromFire(room,fitting){
  const m=mouthFor(room.scene),heat=room.firebox;
  const centre=gasPosition(m,heat.cx,heat.cy);
  const size=gasRadius(m,heat.spreadX,heat.spreadY);
  const [, ,radius,power]=fitting.lamp;
  const strength=1.65*bedExposure(heat.power);
  const thrust=Math.min(1.45,heat.exhaust*4.5);
  const throat=gasPosition(m,heat.cx,.13);
  return {...fitting,lamp:[...centre,radius,power*strength],shape:[...size,0,0],
    heat:thrust,vent:[...throat,thrust],measured:true};
}

export function heatPlume(source){
  if(source.vent)return source.vent;
  const [x,y,,power]=source.lamp;
  return [x,y,power*source.heat];
}
