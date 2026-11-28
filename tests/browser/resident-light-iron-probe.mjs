import { lightsInView } from "../../web/app/lighting/incident.js";
import { illuminateStamp } from "../../web/app/lighting/relighting/canvas.js";
import { residentTile } from "../../web/app/lighting/relighting/residents.js";
import { lightCostume } from "../../web/app/lighting/relighting/surface.js";
import { sheet } from "./stage-probe.mjs";

function ray([u,v],s,l){
  const t=l.castFraction,co=Math.cos(s.tilt),si=Math.sin(s.tilt);
  return [(s.x+u*s.width/100*co-v*si-t*l.lamp[0])/(1-t),
    (s.y+u*s.width/100*si+v*co-t*l.lamp[1])/(1-t)];
}
function print(tile,xy,lights){
  const c=sheet().getContext("2d");
  const stamp={tile,matrix:new DOMMatrix().translate(...xy),dest:[-16,-16,39,54]};
  illuminateStamp(c,stamp,{area:[0,0,960,540],scale:[1,1],lights});
  return c.getImageData(0,0,960,540).data;
}
function patch(images,[x,y]){
  const sum={count:0,exposed:0,covered:0,portError:0,second:0,mixtureError:0};
  for(let dy=-1;dy<=1;dy++)for(let dx=-5;dx<=5;dx++){
    const k=4*((Math.round(y)+dy)*960+Math.round(x)+dx);
    if(images[0][k+3]<220)continue;
    const [flat,open,iron,candle,mixed]=images.map(p=>p[k]);
    sum.count++;sum.exposed+=Math.abs(open-flat);sum.covered+=Math.abs(iron-flat);
    sum.portError+=Math.abs(open-iron);sum.second+=Math.abs(candle-flat);sum.mixtureError+=Math.abs(mixed-candle);
  }
  return sum;
}
function asInk(hole,iron,source){
  const area=[Math.floor(hole[0])-16,Math.floor(hole[1])-8,40,38];
  const c=document.createElement("canvas");c.width=area[2];c.height=area[3];
  const ink=c.getContext("2d",{willReadFrequently:true});ink.fillStyle="#c0b9ab";ink.fillRect(2,2,36,34);
  lightCostume(ink,{width:c.width,height:c.height,stamps:[]},area,[1,1],[source]);
  const at=([x,y])=>Array.from(ink.getImageData(Math.round(x)-area[0],Math.round(y)-area[1],1,1).data);
  return {slit:at(hole),blocked:at(iron),air:at(area)};
}
export function shadeTheApron(room){
  const origin=46*960;
  const [gallery]=lightsInView({...room,origin,time:0,reducedMotion:true},origin);
  const metal=gallery.curtains[0],hole=ray([-19,-77],metal,gallery),iron=ray([-19,-65],metal,gallery);
  const candle={lamp:[iron[0]+41,iron[1]-29,145,1.5]},open={...gallery,curtains:[]};
  const tile=residentTile("ada","coat"),images=[[],[open],[gallery],[candle],[gallery,candle]].map(s=>print(tile,hole,s));
  return {port:patch(images,hole),iron:patch(images,iron),unprinted:asInk(hole,iron,gallery)};
}
