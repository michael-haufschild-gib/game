import { grain, lampGlow, linear, path, placement, rivet, rubbedEdge, stroke } from "../../../scenery/kit/material.js";
import { theatreLamp } from "../../../scenery/fittings/footlight.js";
import { notch, timber } from "../../../scenery/kit/workshop.js";

import { braceEnds, flatOutline } from "./carpenter-layout.js";

const WALL = new Path2D("M564 252Q588 244 604 251L650 244 701 250 725 244 766 249 778 257 773 417 753 422 568 419Z");
const LEAF = new Path2D("M-33 53 -30-34Q-17-61 8-53Q30-48 33-33L33 53Z");
const FLAT = new Path2D("M"+flatOutline.map(point=>point.join(" ")).join("L")+"Z");
const SHOE = new Path2D("M-13 7 -11 1 -6-1 6-2 11 0 14 5 12 8 -7 10Z");

function workWall(ctx,state,door,texture) {
  path(ctx,WALL,linear(ctx,[569,250],[773,410],[[0,"#886e51"],[.4,"#7c6148"],[1,"#443a32"]]),"#a38a66");
  grain(ctx,WALL,texture);
  ctx.save();
  ctx.clip(WALL);
  for (let i=0;i<8;i++) {
    const y=270+i*21,offset=i%2*26;
    stroke(ctx,[[563,y],[628,y+1],[678,y-1],[768,y+2]],"#5f4b3a",1.35);
    for(let j=0;j<4;j++){
      const x=578+54*j+offset;
      stroke(ctx,[[x,y+1],[x-1,y+20]],"#62503e",1.2);
    }
  }
  ctx.fillStyle="rgba(31,24,21,.43)";
  ctx.fillRect(state.shadowX-11,door.y-48,13,120);
  stroke(ctx,[[state.shadowX,door.y-48],[state.shadowX,door.y+68]],"#41352d",2);
  ctx.restore();
  ctx.save();
  ctx.translate(door.x+27,door.y+12);
  ctx.scale(Math.cos(door.angle),1);
  ctx.strokeStyle=door.interactive ? "#ddc39a" : "#44372b";
  ctx.lineWidth=1.7;
  ctx.stroke(LEAF);
  if (door.angle) path(ctx,LEAF,"#413226","#9b815f");
  ctx.restore();
  rivet(ctx,door.x,door.y,3.4);
  if (door.interactive) lampGlow(ctx,door.x,door.y,21,.34);
}

function chalkPlumb(ctx) {
  stroke(ctx,[[532,283],[532,310],[532,406]],"#cbbe9a",1.15);
  for(const y of [310,406]) stroke(ctx,[[526,y],[538,y]],"#ebd9ae",1.8);
  stroke(ctx,[[528,283],[531,280],[537,283]],"#c4ad83",1.2);
}

function paintedFlat(ctx,state,flat,texture) {
  ctx.save();
  ctx.translate(flat.x,flat.y);
  ctx.rotate(flat.angle);
  path(ctx,FLAT,linear(ctx,[-17,0],[18,0],[[0,"#53422f"],[.18,"#8f7654"],[.75,"#756450"],[1,"#42372b"]]),rubbedEdge(state,flat));
  grain(ctx,FLAT,texture);
  stroke(ctx,[[0,0],[0,-96],[0,-122]],"#d6c9a9",1.1);
  stroke(ctx,[[-11,-96],[14,-96]],"#e0c899",2.2);
  stroke(ctx,[[-10,-8],[-12,-61],[-8,-100]],"#4c4134",2);
  rivet(ctx,0,-96,2.4);
  rivet(ctx,0,0,3.3);
  ctx.restore();
}

function brace(ctx,prop,texture) {
  const [anchor,tip]=braceEnds(prop);
  timber(ctx,anchor,tip,7,texture);
  rivet(ctx,...anchor,2.2);
  rivet(ctx,...tip,2);
}

export function carpenterStation(ctx,state,texture) {
  const [short,long,flat,lamp,door,outer,inner]=state.props;
  if (!inner) return;
  workWall(ctx,state,door,texture);
  chalkPlumb(ctx);
  timber(ctx,[219,414],[329,424],5,texture);
  notch(ctx,230,410);notch(ctx,316,421);
  timber(ctx,[275,381],[473,381],5,texture);
  timber(ctx,[287,384],[282,420],5,texture);
  timber(ctx,[455,383],[462,421],5,texture);
  timber(ctx,[402,414],[580,414],10,texture);
  for (const shoe of [outer,inner]) placement(ctx,shoe,() => path(ctx,SHOE,"#362f29","#b3976f"));
  notch(ctx,526,408);
  paintedFlat(ctx,state,flat,texture);
  brace(ctx,long,texture);
  brace(ctx,short,texture);
  placement(ctx,lamp,() => theatreLamp(ctx,state,lamp,texture));
}
