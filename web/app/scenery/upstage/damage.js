import { changedBounds } from "../../engine/cutout-surface.js";
import { galleryBounds } from "../../circles/03-gluttony/rain-gallery/survey.js";
import { shadeBounds } from "../../cast/shades/tableaux.js";
import { workingOpening } from "../../circles/10-square/morning/opening.js";
import { wicketBounds } from "../../circles/03-gluttony/breadlinecast/wickets.js";

function limit([x,y,w,h]) {
  const l=Math.max(0,Math.floor(x)),t=Math.max(0,Math.floor(y));
  const r=Math.min(960,Math.ceil(x+w)),b=Math.min(540,Math.ceil(y+h));
  return r>l && b>t?[l,t,r-l,b-t]:null;
}
const performed=new Map([[0,[547,188,231,174]],[9,[220,95,624,331]],[11,[680,174,55,56]],[13,[706,241,60,60]],[28,[420,366,87,87]],
  [35,[124,277,141,36]],[36,[786,199,91,106]],[40,[202,237,46,44]],[41,[636,129,119,50]],
  [55,[92,167,68,65]],[56,[434,201,134,116]],[58,[701,270,78,76]]]);
function beyond(room){
  if(!room.recess)return null;
  const [x,y,w,h]=room.recess.picture;
  if(room.scene===0)return [x,y+h*.46-22,w,h*.17+26];
  if(room.scene===7)return [x+w*.484-122,y+h*.51-64,244,140];
  if(room.scene===21)return [x+w*.51-125,y+h*.48-39,250,125];
  if(room.scene===49)return [x+w*.496-27,y+h*.283-66,84,68];
  return null;
}
function footprints(layer,base){
  const {room,people,wall,kitchen}=layer;
  const boxes=[performed.get(room.scene),beyond(room),wall?.box,kitchen,room.rainBank&&galleryBounds,workingOpening(room),wicketBounds(room)].filter(Boolean);
  let all=people.length?limit(shadeBounds(room,people,base)):null;
  for(const [x,y,w,h] of boxes)all=changedBounds(all,limit([x+room.origin-base-2,y-2,w+4,h+4]));
  return all;
}
export function layerBounds(layers,base){
  let all=null;
  for(const layer of layers){
    if(layer.room.scene===29 || layer.room.distantCue)return [0,0,960,540];
    all=changedBounds(all,footprints(layer,base));
  }
  return all;
}
