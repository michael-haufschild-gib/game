import { collar } from "./hit-shapes.js";
import { glassOutline, caseOutline } from "./outlines.js";
import { practice, track } from "./traces.js";
import { cast, drawPuppet } from "../../../cast/company/puppet.js";
import { grain, linear, path, stroke } from "../../../scenery/kit/material.js";
import { timber } from "../../../scenery/kit/workshop.js";

const mirror=new Path2D(glassOutline.svg);
const halves=[new Path2D("M-23-18 3-18-2-5 3 0-2 7 0 18-23 18Z"),
  new Path2D("M3-18 23-18 23 18 0 18-2 7 3 0-2-5Z")];
const faces=new Map();

function memoryFace(x){
  let tile=faces.get(x);
  if(!tile){
    tile=document.createElement("canvas");tile.width=48;tile.height=37;faces.set(x,tile);
  }
  const p=cast(22+x,53,.69,-1);
  p.hand=[5,-52-x];p.far=[7,-34];p.head=-.10;
  const c=tile.getContext("2d");
  c.fillStyle="#715740";c.fillRect(0,0,48,37);
  stroke(c,[[0,23],[48,21]],"#9d7450",3);drawPuppet(c,"lucia",p);
  return tile;
}
function reflection(ctx,s,remember) {
  if(!remember)return;
  ctx.save();ctx.clip(mirror);ctx.globalAlpha=.86;
  if(s.shards){
    halves.forEach((half,i)=>{ctx.save();ctx.clip(half);ctx.drawImage(memoryFace(i?3:0),-24,-18);ctx.restore();});
  }else ctx.drawImage(memoryFace(0),-24,-18);
  ctx.restore();
}
function pane(ctx,s,remember,texture) {
  path(ctx,mirror,linear(ctx,[-22,-17],[18,19],[[0,"#c2bc9a"],[.2,"#7d8a83"],[.46,"#43504f"],[1,"#8b897c"]]),"#a99571");
  grain(ctx,mirror,texture);reflection(ctx,s,remember);
  if(s.shards)stroke(ctx,[[3,-18],[-2,-5],[3,0],[-2,7],[0,18]],"#262b2b",1.8);
  stroke(ctx,[[-19,-13],[-10,-15],[-5,-15]],"#dad5ba",1.35);
  for(const x of [-16,-11,-6])stroke(ctx,[[x,16],[x+1,19],[x+4,19]],"#637989",1.9);
}
function box(ctx,left,top,s,texture) {
  const box=new Path2D(caseOutline.svg);
  ctx.save();ctx.translate(left,top);
  path(ctx,box,"#65513c","#aa9371");grain(ctx,box,texture);
  path(ctx,new Path2D("M-24-4-19-7 21-7 27-4 19 0-21 1Z"),"#2b2826","#907b60");
  if(!s.cover)timber(ctx,[-23,-4],[-15,-39],7,texture);
  else path(ctx,new Path2D(collar.svg),"#524648","#84716a");
  ctx.restore();
}
function tilt(ctx,p,scene){
  ctx.translate(p.x,p.y);
  const side=scene===57;
  ctx.rotate(side?-.1:.06);
  const scale=side?.95:.7;
  ctx.scale(scale,scale);
}
export function shaving(ctx,room,texture) {
  const s=room.breakwater,scene=room.scene;
  const p=room.props.find(q=>[1300,1301,1312,1314].includes(q.kind));
  if(!p)return;
  if(scene===60){track(ctx,p,s.shards,texture);return;}
  if(scene===56&&!practice(ctx,room,texture))return;
  if(scene===56 || scene===62)box(ctx,p.x-1,p.y+19,s,texture);
  if(scene===57)timber(ctx,[p.x-16,p.y+19],[p.x+20,p.y+17],5,texture);
  ctx.save();tilt(ctx,p,scene);
  pane(ctx,s,scene===57&&!room.kitchenExtinguished,texture);ctx.restore();
  if(scene===62)stroke(ctx,[[p.x+12,p.y+16],[p.x+28,p.y+14],[p.x+34,p.y+12]],"#c8c3aa",2.2);
}
