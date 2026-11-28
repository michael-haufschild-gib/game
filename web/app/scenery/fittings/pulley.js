import { grain, linear, oval, path, rivet, rubbedEdge, stroke } from "../kit/material.js";
import { pigFace, mendingRibbon } from "../kit/ballast-outline.js";
import { fittedPrint,sheavePrint,backOfBasket } from "../kit/salvaged.js";
import { timber } from "../kit/workshop.js";

const PIG = new Path2D(pigFace.svg);
const IRON_FACE = new Path2D("M-16-5 -9-10 9-10 18-6 12-2 -9 0Z");
const BAND = new Path2D("M-13-10 -9-12 -4-12 -6-7 -6 1 -7 13 -13 14 -12 0Z");
const RIBBON = new Path2D(mendingRibbon.svg);
const BASKET = new Path2D("M-30 3Q-8 9 30 3L26 14Q1 23 -24 15Z");
const GIRDER = new Path2D("M479 189 486 185 584 185 587 189 584 196 481 198Z");

function ironLoop(ctx, x, y, radius) {
  ctx.beginPath();
  ctx.ellipse(x, y, radius, radius*1.23, .16, 0, Math.PI*2);
  ctx.lineWidth = 4;
  ctx.strokeStyle = "#241d1c";
  ctx.stroke();
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = "#c3a37e";
  ctx.stroke();
}

export function ballast(ctx, state, prop, texture) {
  const edge = rubbedEdge(state, prop);
  ironLoop(ctx, -.5, -13.7, 6.8);
  path(ctx, PIG, linear(ctx, [-8,-10], [4,13], [[0,"#998979"], [.27,"#736a5e"], [.58,"#514e49"], [1,"#342d2b"]]), edge);
  path(ctx, IRON_FACE, "#928675");
  grain(ctx, PIG, texture);
  fittedPrint(ctx,"lead-ballast",PIG,[-26,-11,52,25]);
  path(ctx, BAND, "#827157", "#bba380");
  path(ctx, RIBBON, "#aa6a4b", "#c49168");
  stroke(ctx, [[-24,6],[-15,9],[9,7],[22,5]], "#ada292", .9);
  stroke(ctx, [[1,-2],[2,2],[5,2],[6,-3]], "#514b42", 1.3);
  stroke(ctx, [[8,-3],[9,1],[12,1],[13,-4]], "#514b42", 1.3);
}

export function cradleSlings(ctx) {
  stroke(ctx, [[-1,-38],[-6,-26],[-27,4]], "#26211b", 3.9);
  stroke(ctx, [[-1,-38],[-6,-26],[-27,4]], "#b79a73", 1.35);
  stroke(ctx, [[0,-38],[9,-25],[27,4]], "#33291f", 3.9);
  stroke(ctx, [[0,-38],[9,-25],[27,4]], "#b89c74", 1.15);
  ironLoop(ctx, 0,-38,3.3);
  backOfBasket(ctx);
  stroke(ctx,[[-27,3],[-12,0],[18,-1],[27,3]],"#9a8061",2);
}

export function cradleLip(ctx, texture, edge) {
  path(ctx, BASKET, "#563b29", edge);
  grain(ctx, BASKET, texture);
  if(fittedPrint(ctx,"wicker-cradle",BASKET,[-30,-4,60,25])){
    stroke(ctx,[[-28,3],[-13,6],[3,7],[20,5],[29,2]],edge,1.3);return;
  }
  stroke(ctx, [[-26,7],[-8,12],[10,12],[28,7]], "#916a46", 2);
  for (const x of [-20, -6, 12, 22]) {
    stroke(ctx, [[x,8],[x-1,15]], "#392b22", 3);
    stroke(ctx, [[x,7],[x,14]], "#a18358", 1);
  }
  stroke(ctx, [[-28,3],[-13,6],[3,7],[20,5],[29,2]], edge, 1.7);
}

export function rigFrame(ctx, texture) {
  timber(ctx,[584,420],[579,175],9,texture);
  stroke(ctx, [[582,418],[575,204],[579,177]], "#947354", 1.9);
  timber(ctx,[579,269],[507,196],9,texture);
  stroke(ctx, [[576,265],[510,196]], "#a1815a", 1.7);
  path(ctx, GIRDER, "#67492f", "#9f805a");
  grain(ctx, GIRDER, texture);
  fittedPrint(ctx,"oak-beam",GIRDER,[479,185,109,13]);
  stroke(ctx, [[484,192],[553,190],[582,190]], "#38281d", 1.3);
  for (const x of [501,559]) rivet(ctx,x,190,2.9);
}

function sheave(ctx, x, displacement) {
  ctx.save();
  ctx.translate(x,202);
  ctx.rotate(displacement/10);
  if(sheavePrint(ctx,10.5)){ctx.restore();return;}
  oval(ctx,0,0,10.5,10.5,"#231a15");
  oval(ctx,0,0,8.6,8.6,"#a08059");
  oval(ctx,0,0,6.6,6.6,"#4d3d31");
  for (let i=0; i<4; i++) {
    ctx.rotate(Math.PI/2);
    stroke(ctx,[[2,0],[7,0]],"#a9875b",1.5);
  }
  rivet(ctx,0,0,3.1);
  ctx.restore();
}

export function tackle(ctx, basket, gate) {
  const rope = new Path2D();
  rope.moveTo(basket.x,basket.y-41);
  rope.lineTo(491,202);
  rope.arc(501,202,10,Math.PI,Math.PI*1.5);
  rope.lineTo(559,192);
  rope.arc(559,202,10,Math.PI*1.5,Math.PI*2);
  rope.lineTo(gate.x,gate.y-87);
  sheave(ctx,501,290-basket.y);
  sheave(ctx,559,290-basket.y);
  ctx.strokeStyle = "#33251e";
  ctx.lineWidth = 3.6;
  ctx.stroke(rope);
  ctx.strokeStyle = "#c6ab7a";
  ctx.lineWidth = 1.25;
  ctx.stroke(rope);
}
