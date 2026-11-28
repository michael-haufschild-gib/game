import { grain, lampGlow, linear, path, placement, rivet, rubbedEdge, stroke } from "../../../scenery/kit/material.js";
import { accessLanding, ironWheel, notch, rope, timber } from "../../../scenery/kit/workshop.js";
import { bagScale,cloth } from "../../../scenery/kit/bag-cloth.js";

const SACK = new Path2D(cloth.svg);
const ICING = new Path2D("M-19 8Q-8 11 -4 7Q2 7 5 9Q10 11 18 6L16 14 9 17 -10 17 -17 15Z");
const PIN = new Path2D("M-15-2 -7-3 -4-6 3-6 7-3 24 1 24 6 7 4 3 6 -3 5 -7 1 -15 1Z");
const SOCKET = new Path2D("M-16-8 -5-8 -2-5 4-5 4-2 -4-2 -7-4 -7 4 -4 2 4 2 4 5 -2 5 -5 8 -16 8Z");

function sandbag(ctx,state,item,texture,wet) {
  const edge=rubbedEdge(state,item);
  const s=bagScale(state,item);
  ctx.translate(0,s.top);ctx.scale(s.width,s.height);
  path(ctx,SACK,linear(ctx,[-11,-11],[14,16],[[0,"#c1a988"],[.23,"#a08a69"],[.65,"#7a6953"],[1,"#574835"]]),edge);
  grain(ctx,SACK,texture);
  if (wet) path(ctx,ICING,"rgba(59,60,52,.72)");
  stroke(ctx,[[-7,-15],[-1,-13],[6,-15]],"#4d3d2c",3.3);
  stroke(ctx,[[-7,-16],[-1,-14],[7,-16],[11,-12]],"#c4aa7b",1.4);
  stroke(ctx,[[-7,-10],[-12,-2],[-14,6]],"#695640",1.3);
  stroke(ctx,[[2,-10],[7,-3],[11,8]],"#71604a",1.1);
  stroke(ctx,[[-11,12],[-8,10],[-3,13],[4,12]],"#ccaf83",1);
}

function tower(ctx,step,target,texture) {
  const x=step.x, y=step.y;
  timber(ctx,[x+19,210],[x+19,422],6,texture);
  notch(ctx,x+21,target);
  rope(ctx,[[x-4,205],[x-4,y-32],[x-26,y-1]]);
  rope(ctx,[[x-4,y-32],[x+24,y-1]],1.8);
  timber(ctx,[x-31,y],[x+30,y],8,texture);
  rivet(ctx,x-25,y,1.8);
  rivet(ctx,x+25,y,1.8);
  ironWheel(ctx,x+5,204,y/9);
}

function auxiliary(ctx,middle,last,latched) {
  const slack=latched?0:21;
  rope(ctx,[[middle.x+9,204],[middle.x+32,202+slack],[last.x-31,203+slack],[last.x+5,204]],2.6);
  stroke(ctx,[[middle.x+7,206],[middle.x+7,middle.y-16]],"#987d58",1.6);
  stroke(ctx,[[last.x+6,207],[last.x+6,last.y-17]],"#a68c68",1.7);
}

function ratchet(ctx,state,pawl,middle) {
  ctx.save();
  ctx.translate(pawl.x-14,middle.y);
  path(ctx,SOCKET,"#655c53","#c7b48c",1.1);
  rivet(ctx,-11,-4.4,1.4);
  rivet(ctx,-11,4.4,1.4);
  ctx.restore();
  ctx.save();
  ctx.translate(pawl.x,pawl.y);
  stroke(ctx,[[0,20],[0,-16]],"#403a34",8);
  const seated=pawl.state===2;
  if (pawl.interactive && !seated) lampGlow(ctx,-13,0,15,.18);
  ctx.rotate(seated?0:pawl.interactive?.35:.82);
  path(ctx,PIN,"#8b7660",rubbedEdge(state,pawl));
  stroke(ctx,[[9,-1],[22,2]],"#d7b47c",1.55);
  rivet(ctx,0,0,2.6);
  ctx.restore();
}

export function stairStation(ctx,state,texture) {
  const [dry,wet,first,middle,last,pawl,exit]=state.props;
  if (!exit) return;
  accessLanding(ctx,exit,texture);
  timber(ctx,[411,192],[671,191],12,texture);
  rope(ctx,[[425,203],[432,195],[524,194],[635,194],[646,199]],2.5);
  tower(ctx,first,385,texture);
  tower(ctx,middle,344,texture);
  tower(ctx,last,336,texture);
  auxiliary(ctx,middle,last,pawl.state===2);
  ratchet(ctx,state,pawl,middle);
  placement(ctx,dry,() => sandbag(ctx,state,dry,texture,false));
  placement(ctx,wet,() => sandbag(ctx,state,wet,texture,true));
}
