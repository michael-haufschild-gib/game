import { grain, lampGlow, linear, oval, path, placement, rivet, rubbedEdge, stroke } from "../../../scenery/kit/material.js";
import { theatreLamp } from "../../../scenery/fittings/footlight.js";
import { upperArmGrip } from "./usher-arm.js";
import { rodEnds } from "../../../scenery/kit/mating.js";
import { stool as stageStool } from "../../../cast/company/stage-props.js";
import { rope, timber } from "../../../scenery/kit/workshop.js";

const MUSLIN = new Path2D("M503 215 551 219 585 216 628 219 670 214 705 216 703 410 693 416 669 412 618 416 586 413 541 417 506 411Z");
const COAT = new Path2D("M-10-4 4-3 12 4 14 37 6 46 16 77 6 81 -4 66 -19 81 -26 78 -18 44 -15 25 -21 12Z");
const HEAD = new Path2D("M-11-7 -16-11 -16-22 -12-26 -11-33 -2-36 5-32 9-26 8-22 13-17 14-15 9-15 7-9 2-8 1-1 -9 0Z");
const HAT = new Path2D("M-24-26 -18-32 -15-43 -12-44 -6-41 1-42 7-39 11-29 17-26 15-23 1-24 -13-21Z");
const RUFF = new Path2D("M-14-6 -9-3 -4-4 0-2 6-6 8-2 5 2 4 7 1 4 -3 8 -6 4 -10 7 -11 3 -15 3Z");
const SHUTTER = new Path2D("M-10-1 -10-40 -6-45 6-45 10-40 10-2 6 3 -7 4Z");

function body(ctx,texture) {
  ctx.save();
  ctx.translate(465,311);
  timber(ctx,[-9,60],[-16,111],7,texture);
  timber(ctx,[1,61],[8,111],7,texture);
  path(ctx,COAT,"#524c42","#97816a");
  grain(ctx,COAT,texture);
  stroke(ctx,[[-12,6],[-8,27],[-7,43],[0,59]],"#a18b69",1.6);
  path(ctx,HEAD,"#8c765e","#c5aa81");
  path(ctx,HAT,"#3e3834","#9f896a");
  stroke(ctx,[[2,-23],[7,-23]],"#3f3028",1.4);
  path(ctx,RUFF,"#c2ac88","#e0c89f");
  ctx.restore();
}

function parchment(ctx,texture,latch) {
  rope(ctx,[[504,52],[505,214]],1.35);
  rope(ctx,[[704,62],[705,214]],1.35);
  path(ctx,MUSLIN,linear(ctx,[510,226],[697,404],[[0,"#a39376"],[.54,"#a18a6a"],[1,"#665542"]]),"#b7a182");
  grain(ctx,MUSLIN,texture);
  stroke(ctx,[[511,222],[546,226],[605,225],[699,221]],"#79664c",1.4);
  stroke(ctx,[[510,405],[551,410],[605,405],[698,406]],"#806e52",1);
  stroke(ctx,[[536,320],[580,280],[607,263],[624,265]],"#7a6248",6);
  stroke(ctx,[[607,263],[616,257],[627,257]],"#7a6248",3);
  stroke(ctx,[[624,272],[629,271],[629,250],[653,249],[654,271]],"#827051",1.2);
  stroke(ctx,[[592,397],[608,397],[608,383],[625,383],[625,369],[647,369]],"#6c573f",2.2);
  // On the lowest tread only the outside ends survive. The stool supplies
  // the missing middle bit with its own moving shadow.
  stroke(ctx,[[566,397],[573,397]],"#d0ab76",2.1);
  stroke(ctx,[[608,397],[616,397]],"#d0ab76",2.1);
  stroke(ctx,[[latch.x-6,latch.y+8],[latch.x-4,latch.y+1],[latch.x,latch.y]],
    "#56442e",3.4);
  stroke(ctx,[[latch.x-3,latch.y+3],[latch.x,latch.y],[latch.x+9,latch.y-1]],
    latch.interactive?"#f6db8a":"#b99861",2.3);
  rivet(ctx,latch.x,latch.y,3.4);
}

function armShadow(ctx,state,elbow,aperture) {
  const shoulder=[495,292.75];
  const projected=[365+(elbow.x-365)*1.25,384+(elbow.y-384)*1.25];
  const tip=[state.shadowX,state.feederDepth];
  const colour=`rgba(40,34,31,${aperture*.78})`;
  ctx.save();
  ctx.clip(MUSLIN);
  stroke(ctx,[shoulder,projected],colour,8);
  stroke(ctx,[projected,tip],colour,5.2);
  oval(ctx,projected[0],projected[1],4.5,4.5,colour);
  const x=state.seatShadowX;
  stroke(ctx,[[x-20,396],[x+1,396],[x+17,395]],colour,4.2);
  stroke(ctx,[[x-11,397],[x-16,416]],colour,3);
  stroke(ctx,[[x+9,396],[x+12,416]],colour,3);
  ctx.restore();
}

function rod(ctx,grip) {
  const ends=rodEnds(grip);
  stroke(ctx,ends,"#332d26",4.8);
  stroke(ctx,ends,"#ac956d",1.8);
  const [x,y]=ends[0];
  stroke(ctx,[[x-3,y+3],[x+3,y-4]],"#bc956a",4.5);
  rivet(ctx,grip.x,grip.y,2.5);
}

function arms(ctx,state,texture,elbow,wrist) {
  timber(ctx,[469,311],[elbow.x,elbow.y],7.5,texture);
  timber(ctx,[elbow.x,elbow.y],[wrist.x-8,wrist.y+2],5.5,texture);
  stroke(ctx,[[wrist.x-10,wrist.y+2],[wrist.x-5,wrist.y-1],[wrist.x,wrist.y]],"#d1b28b",3.2);
  const cuff=upperArmGrip(elbow);
  ctx.save();ctx.translate(cuff.x,cuff.y);ctx.rotate(state.props[0].angle);
  stroke(ctx,[[0,-4],[0,4]],"#be9967",4.2);ctx.restore();
  rivet(ctx,469,311,3.5);
  for (const pin of [elbow,wrist]) {
    rivet(ctx,pin.x,pin.y,2.5);
    if (pin.visible) oval(ctx,pin.x,pin.y,1.5,1.5,"#fff1c0");
  }
  if (state.focusId===0) lampGlow(ctx,elbow.x,elbow.y,16,.24);
}

export function usherStation(ctx,state,texture) {
  const [,grip,stool,shutter,latch,wrist,elbow]=state.props;
  if (!elbow) return;
  const aperture=(396-shutter.y)/84;
  parchment(ctx,texture,latch);
  latchThread(ctx,state,latch);
  armShadow(ctx,state,elbow,aperture);
  if (latch.interactive) lampGlow(ctx,latch.x,latch.y,17,.46);
  body(ctx,texture);
  arms(ctx,state,texture,elbow,wrist);
  rod(ctx,grip);
  stageStool(ctx,stool.x,416,1.04,false);
  timber(ctx,[354,403],[354,305],4,texture);
  const fixedLamp={x:350,y:399,visible:true,id:-5};
  placement(ctx,fixedLamp,() => theatreLamp(ctx,state,fixedLamp,texture,.045+.955*aperture));
  placement(ctx,shutter,() => {
    path(ctx,SHUTTER,"#4c4236",rubbedEdge(state,shutter));
    rivet(ctx,0,0,3.6);
  });
}

function latchThread(ctx,state,latch) {
  const seated=Math.max(0,1-Math.abs(state.seatShadowX-592)/24);
  const pin=[latch.x+9,latch.y+4-4*seated];
  const tread=[609,399-2*seated];
  stroke(ctx,[pin,[667,331],[667,364],[635,380],tread],"#6f5841",1.75);
  stroke(ctx,[[667,331],[666,363],[634,380],tread],"#b89b72",.8);
  stroke(ctx,[[609,390],[609,397],[616,397]],"#6d5339",2.7);
  for(const [x,y] of [pin,tread])rivet(ctx,x,y,2.1);
}
