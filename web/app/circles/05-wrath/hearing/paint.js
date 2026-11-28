import { engraving } from "../../../scenery/kit/material.js";
import { drawVellum } from "../acoustics/acting.js";
import { documentSlip,ferry } from "../apparatus/river.js";
import { chair,rest } from "./chair.js";
import { people } from "./company.js";
import { mother } from "./oar.js";
import { hood,river,shore,tackle,wash } from "./quay.js";
const textures=new WeakMap();
function playing(c,s,ink){
  river(c,s);mother(c,s,ink);shore(c,ink);chair(c,s,ink);
  ferry(c,{x:s.x,y:s.keel},ink,s.roll);wash(c,s);hood(c,s,ink);
  people(c,s,s.offset,s.offset+960);tackle(c,s,ink);
  rest(c,872,359,s.phase===5);rest(c,1031,421,s.phase===5);
}
function before(c,r,s,ink){
  mother(c,s,ink);shore(c,ink);chair(c,s,ink);people(c,s,s.offset,s.offset+960);rest(c,872,359,false);
  if(r.scene===30&&r.passed){
    ferry(c,{x:523,y:394},ink);documentSlip(c,{x:523,y:387},ink);
  }
}
export function paintHearing(c,r){
  const s=r.hearing;
  if(!r.started||!s||r.scene===28)return;
  if(!textures.has(c))textures.set(c,engraving(c));
  const ink=textures.get(c);
  c.save();c.beginPath();c.rect(0,0,960,540);c.clip();c.translate(-s.offset,0);
  if(r.scene===32&&s.ownsAda)people(c,s,s.offset,s.offset+960);
  if(r.scene!==32&&s.started)playing(c,s,ink);
  if(r.scene!==32&&!s.started)before(c,r,s,ink);
  c.restore();
  drawVellum(c,r);
}
