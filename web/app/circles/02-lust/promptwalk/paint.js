import { engraving,stroke } from "../../../scenery/kit/material.js";
import { timber } from "../../../scenery/kit/workshop.js";
import { balcony } from "./balcony.js";
import { desk } from "./desk.js";
import { inTheWindow } from "./company.js";
import { shape,taper } from "./hardware.js";
import { recess } from "./alcoves.js";
function returnWindow(c,r,ink){
  if(!r.promptwalk.departed)return;
  shape(c,"M837 424 837 341 Q865 320 907 328 L943 342 943 425Z","#3f342f","#78634e",ink);
  for(const x of [838,942])timber(c,[x,342],[x,425],4,ink);
  taper(c,914,355);inTheWindow(c,r);
  timber(c,[837,425],[944,425],5,ink);
  stroke(c,[[840,341],[861,333],[907,334],[940,342]],"#938067",2.2);
}
const paints={8:balcony,9:desk,12:returnWindow},textures=new WeakMap();
export function paintRecordingWalks(ctx,r){
  const paint=paints[r.scene];
  if(!r.started||!r.promptwalk||!paint)return;
  if(!textures.has(ctx))textures.set(ctx,engraving(ctx));
  ctx.save();if(r.scene===8||r.scene===9)recess(ctx,r.scene-8);
  paint(ctx,r,textures.get(ctx));ctx.restore();
}
