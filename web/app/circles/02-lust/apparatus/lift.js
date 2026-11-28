import { trunk, platform } from "./outlines.js";
import { canopyFace } from "./cloth-layout.js";
import { grain, linear, path, placement, rivet, rubbedEdge, stroke } from "../../../scenery/kit/material.js";
import { ironWheel, notch, rope, timber } from "../../../scenery/kit/workshop.js";
import { bridalChest,kerchief,weddingSail } from "./bridal-paper.js";
import { silk, streamer, tail } from "./windshop.js";

import { weddingHorns } from "./wedding-horns.js";

const CANOPY=["#9c6c70","#d09b89","#e0b697"];
const TRUNK=new Path2D(trunk.svg);
const PLATFORM=new Path2D(platform.svg);

function chestBox(ctx,state,chest,texture) {
  if(bridalChest(ctx))return;
  const edge=rubbedEdge(state,chest);
  path(ctx,TRUNK,linear(ctx,[-17,-15],[17,13],[[0,"#a18060"],[.35,"#875d46"],[.7,"#694938"],[1,"#3e302b"]]),edge);
  grain(ctx,TRUNK,texture);
  for(const x of [-13,12]){
    stroke(ctx,[[x-1,-15],[x+1,-5],[x,12]],"#463a32",3.3);
    stroke(ctx,[[x-2,-15],[x,-5],[x-1,11]],"#b89a70",1);
  }
  stroke(ctx,[[-22,-5],[-8,-4],[20,-6]],"#c5946d",1.3);
  rivet(ctx,0,-3,2.8);
}

function netFrame(ctx,landing,texture) {
  timber(ctx,[456,419],[451,213],9,texture);
  timber(ctx,[606,419],[610,212],8,texture);
  timber(ctx,[443,214],[618,212],10,texture);
  timber(ctx,[452,252],[480,218],6,texture);
  timber(ctx,[608,248],[585,217],6,texture);
  timber(ctx,[landing.x+9,landing.y],[landing.x+53,landing.y],6,texture);
  notch(ctx,landing.x-3,landing.y);
}

export function lift(ctx,state,texture) {
  const [sail,cleat,chest,seal,car,berth,reef]=state.props;
  netFrame(ctx,cleat,texture);
  timber(ctx,[346,419],[348,246],6,texture);
  const face=canopyFace(sail);
  if(!weddingSail(ctx,face))silk(ctx,face,texture,CANOPY);
  emberLine(ctx,sail,car,berth);
  tail(ctx,state,sail);
  streamer(ctx,404,277,35,state.reducedMotion ? 0 : state.time*3);
  rivet(ctx,reef.x,reef.y,2);
  placement(ctx,car,()=>{path(ctx,PLATFORM,"#78614b","#bc9c74");grain(ctx,PLATFORM,texture);});
  timber(ctx,[berth.x-24,berth.y+14],[berth.x+27,berth.y+14],6,texture);
  placement(ctx,chest,()=>chestBox(ctx,state,chest,texture));
  weddingHorns(ctx,state);
  rivet(ctx,seal.x+15,seal.y-12,2.3);
  placement(ctx,seal,()=>kerchief(ctx));
}

function emberLine(ctx,sail,car,berth) {
  rope(ctx,[[sail.x,sail.y],[412,233],[486,224],[486,car.y-25],[car.x-29,car.y]],1.8);
  rope(ctx,[[486,car.y-25],[car.x+31,car.y-2]],1.8);
  rope(ctx,[[487,car.y-27],[487,224],[berth.x,224],[berth.x,berth.y-21],[berth.x-21,berth.y+12]],2);
  rope(ctx,[[berth.x,berth.y-21],[berth.x+22,berth.y+12]],1.5);
  ironWheel(ctx,488,222,car.y/10);
  ironWheel(ctx,berth.x-7,229,car.y/10);
}
