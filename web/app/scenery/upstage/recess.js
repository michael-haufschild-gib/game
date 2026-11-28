import { changedBounds } from "../../engine/cutout-surface.js";
import { gulfMouth,paintOpening } from "../../cast/shades/gulf.js";
import { stormMouth } from "../../cast/shades/storm.js";
import { styxOpening } from "../../circles/05-wrath/styx/opening.js";
import { rainOpening } from "../../circles/03-gluttony/hungry/culvert.js";
import { infernalCity } from "../../cast/shades/necropolis.js";
import { inkDitches } from "../../cast/shades/ditches.js";
import { giltRoad } from "../../cast/shades/gilt-road.js";
import { morningAperture } from "../../circles/10-square/morning/opening.js";
import { rainyBank } from "../../circles/03-gluttony/rain-gallery/backdrop.js";
import { stovePatch } from "../../effects/hearth/paint.js";

const openings=new Map([[0,gulfMouth],[7,stormMouth],[18,rainOpening],[21,giltRoad],[28,styxOpening],
  [34,styxOpening],[35,infernalCity],[36,infernalCity],[49,inkDitches],[50,inkDitches],
  [62,morningAperture],[63,morningAperture]]);
function exposed(room,base){
  return openings.get(room.scene)?.(room,base-room.origin);
}
function footprint(box,offset){
  const [x,y,w,h]=box,l=Math.max(0,Math.floor(x+offset-3));
  const r=Math.min(960,Math.ceil(x+w+offset+3));
  const top=Math.max(0,Math.floor(y-3)),bottom=Math.min(540,Math.ceil(y+h+3));
  return r>l && bottom>top?[l,top,r-l,bottom-top]:null;
}
function sections(stage,base){
  const next=new Map();
  for(const room of stage.locations){
    room.recess=exposed(room,base);
    const mouth=room.recess,offset=room.origin-base;
    const opening=mouth && {key:room.scene,revision:0,box:mouth.box,draw:c=>paintOpening(c,mouth)};
    room.rainBank=null;
    for(const piece of [opening,stovePatch(room),rainyBank(room,base)]){
      if(!piece)continue;
      const area=footprint(piece.box,offset);
      if(area)next.set(piece.key,{...piece,area,offset});
    }
  }
  return next;
}
function dirt(previous,next){
  let rect=null;
  for(const [key,old] of previous)if(!next.has(key))rect=changedBounds(rect,old.area);
  for(const [key,piece] of next){
    const old=previous.get(key);
    if(old?.offset===piece.offset && old.revision===piece.revision)continue;
    rect=changedBounds(changedBounds(rect,old?.area),piece.area);
  }
  return rect;
}
function repaint(ctx,sections,damage){
  ctx.save();ctx.beginPath();ctx.rect(...damage);ctx.clip();ctx.clearRect(...damage);
  for(const piece of sections.values()){
    ctx.save();ctx.translate(piece.offset,0);piece.draw(ctx);ctx.restore();
  }
  ctx.restore();
}
export function recessedScenery(){
  const image=document.createElement("canvas");image.width=960;image.height=540;
  const ctx=image.getContext("2d");
  let revision=0,previous=new Map(),damage=null;
  return {image,get revision(){return revision;},get damage(){return damage;},get active(){return previous.size>0;},
    paint(stage,view){
      const next=sections(stage,view.center-480);
      const area=dirt(previous,next);
      if(!area)return;
      damage=area;revision++;repaint(ctx,next,damage);previous=next;
    }};
}
