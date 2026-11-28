import { grain, lampGlow, linear, oval, path, rivet, rubbedEdge, stroke } from "../kit/material.js";
import { basinLine } from "../../effects/water/vessel.js";
import { pipeBands, skids, tideScars, woodenPlanks } from "../kit/wet-wood.js";
import { lightBelow } from "../../effects/water/refraction.js";
import { aboveBasin } from "../practicals/over-water.js";
import { fittedPrint } from "../kit/salvaged.js";

const SOURCE = new Path2D("M465 317Q507 310 558 317L563 326 563 469 458 469 459 336Z");
const WELL = new Path2D("M610 364Q655 354 702 357L719 368 722 465 714 472 622 473 616 466Z");
const PIPE = new Path2D("M557 427 617 427 623 434 620 445 561 446Z");
const GATE = new Path2D("M-13-76 -10-82 -4-84 8-83 14-75 11 34 6 39 -12 38Z");
const BOOK = new Path2D("M-20-9 -1-13 21-9 22 6 2 7 -18 10Z");
const COVER = new Path2D("M-20-10 -2-14 20-10 19 2 2 5 -18 6Z");
const CORK = new Path2D("M-25 8 -19 5 19 3 27 7 24 13 -18 16 -25 13Z");
const STOPS = [[0,"#a28457"], [.13,"#72583b"], [.54,"#49392a"], [.86,"#352923"], [1,"#705a40"]];

export function basinShell(ctx, shape, texture, bounds) {
  path(ctx,shape,linear(ctx,[0,321],[0,473],[[0,"#312a26"],[.4,"#342d27"],[1,"#211e1b"]]),"#a18864");
  ctx.save();
  ctx.clip(shape);
  const [l,r,t,b]=bounds;
  if(!fittedPrint(ctx,"wet-lining",shape,[l,t,r-l,b-t]))woodenPlanks(ctx,...bounds);
  tideScars(ctx,bounds[0],bounds[1],373);
  ctx.restore();
  grain(ctx,shape,texture);
}

export function flumeBack(ctx,texture) {
  path(ctx,PIPE,"#473d30","#9b8465");
  basinShell(ctx,SOURCE,texture,[458,564,312,471]);
  basinShell(ctx,WELL,texture,[611,722,356,474]);
  stroke(ctx,[[469,320],[480,326],[552,324]],"#7e694d",1.8);
  stroke(ctx,[[466,325],[462,407],[464,460]],"#624f3e",2);
  stroke(ctx,[[614,364],[627,372],[702,368],[713,362]],"#816c53",1.7);
  stroke(ctx,[[627,372],[630,443],[628,464]],"#5f5040",2.8);
  for (let i=0; i<8; i++) {
    const y = 382+i*9;
    stroke(ctx,[[703,y],[i%2 ? 707 : 711,y-1]],"#9f896a",1);
  }
}

export function water(ctx, shape, bounds, level, field,room) {
  const [left,right] = bounds;
  if(field?.depth===0)return;
  const points=basinLine(left,right,level,field);
  ctx.save();
  ctx.clip(shape);
  ctx.beginPath();
  for (const [x,y] of points)ctx.lineTo(x,y);
  const bottom=field?level+field.depth-field.rise:475;
  ctx.lineTo(right,bottom);
  ctx.lineTo(left,bottom);
  ctx.closePath();
  ctx.fillStyle = linear(ctx,[left,level],[left,bottom],[[0,"rgba(134,151,134,.32)"],[.10,"rgba(61,89,81,.45)"],[.54,"rgba(34,61,57,.60)"],[1,"rgba(23,41,40,.77)"]]);
  ctx.fill();
  ctx.clip();
  for(const source of aboveBasin(room))lightBelow(ctx,points,bottom,source);
  stroke(ctx,points,"#c7bfa3",1.35);
  ctx.restore();
}

function feederRow(ctx,clock,energy) {
  const offset = clock*14;
  for (let i=0;i<6;i++) {
    const x=564+((i*13+offset)%53);
    const y=436+Math.sin(i*1.9+clock)*1.7;
    stroke(ctx,[[x,y],[x+4+energy*3,y]],"#a3a48a",.8);
  }
}

export function basinWater(ctx,state) {
  const time=state.reducedMotion ? 0 : state.time;
  const depth=state.feederDepth ?? (2.45-state.water*2.45/3)/2;
  const head=Math.max(0,depth-state.water*2.45/3);
  const energy=state.gate*Math.sqrt(head);
  water(ctx,SOURCE,[458,564],472-depth*99/(2.45/3),state.basins?.[0],state);
  if (state.water>0) water(ctx,WELL,[611,723],472-99*state.water,state.basins?.[1],state);
  if (state.gate<=0 && state.water<=0) return;
  ctx.save();
  ctx.clip(PIPE);
  ctx.fillStyle="#51605c";
  ctx.fillRect(556,428,68,18);
  if (energy>.015) feederRow(ctx,time,energy);
  ctx.restore();
}

function strap(ctx, points) {
  stroke(ctx,points,"#2d2119",5);
  stroke(ctx,points,"#87694c",2.2);
}

export function flumeRims(ctx) {
  pipeBands(ctx);
  skids(ctx,459,563,468);
  skids(ctx,618,720,471);
  strap(ctx,[[461,316],[484,313],[540,313],[558,316]]);
  strap(ctx,[[612,362],[636,358],[699,356],[716,364]]);
  strap(ctx,[[615,362],[619,465],[626,472],[714,471],[721,463],[718,365]]);
  stroke(ctx,[[460,466],[473,470],[555,468]],"#775b40",4);
  stroke(ctx,[[617,432],[619,438],[616,445]],"#8a7356",3);
  for (const [x,y] of [[620,373],[624,461],[714,368],[715,460],[465,329],[550,320]]) rivet(ctx,x,y,1.9);
}

export function gateBoard(ctx,texture) {
  stroke(ctx,[[0,-89],[0,-81]],"#a38a66",3.5);
  path(ctx,GATE,linear(ctx,[-13,0],[14,0],STOPS),"#b09973");
  grain(ctx,GATE,texture);
  stroke(ctx,[[-6,-78],[-5,-51],[-7,-12],[-7,36]],"#9a7e54",.9);
  stroke(ctx,[[3,-82],[2,-19],[3,35]],"#31261d",1.6);
  for (const y of [-66,21]) {
    stroke(ctx,[[-11,y+1],[12,y]],"#312a24",6);
    stroke(ctx,[[-11,y-1],[12,y-2]],"#8d806a",1);
    rivet(ctx,-7,y,1.45);
    rivet(ctx,8,y,1.45);
  }
}

export function register(ctx,state,prop,texture) {
  if (prop.interactive) lampGlow(ctx,0,0,32,.29);
  path(ctx,CORK,"#816844","#ac9369");
  grain(ctx,CORK,texture);
  path(ctx,BOOK,"#bcb098","#d0c4a6");
  if(fittedPrint(ctx,"oxblood-register",BOOK,[-20,-13,42,24])){
    stroke(ctx,[[10,6],[9,10],[13,12],[14,10]],"#9d493c",1.65);
    return;
  }
  path(ctx,COVER,"#694e34",rubbedEdge(state,prop));
  grain(ctx,COVER,texture);
  stroke(ctx,[[-16,3],[-17,-6],[-2,-9],[15,-7]],"#b09465",1);
  stroke(ctx,[[-5,-11],[-3,-3],[-2,5]],"#b4a086",2.2);
  oval(ctx,-1,-3,3.8,2.1,"#a36048");
}
