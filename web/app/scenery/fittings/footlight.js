import { hood, hull, stand } from "../kit/lamp-outlines.js";
import { grain, lampGlow, linear, oval, path, rivet, rubbedEdge, stroke } from "../kit/material.js";
import { wick } from "../../engine/wicks.js";

const POST = new Path2D("M-9 70 -10 65 -6 62 -4 58 -4-9 -7-13 -5-17 -3-18 -2-23 1-26 4-23 4-18 7-15 7-12 4-9 5 58 7 61 7 64 11 66 11 70Z");
const FOLD = new Path2D("M-18 1 -17-38 -15-47 -6-51 4-51 13-47 16-42 16-1 12 4 -14 6Z");
const PANEL = new Path2D("M-13-10 -13-37 -9-44 -2-46 7-44 11-39 12-11Z");
const HULL = new Path2D(hull.svg);
const HOOD = new Path2D(hood.svg);
const STAND = new Path2D(stand.svg);

export function aislePost(ctx,texture) {
  oval(ctx,5,72,15,3,"rgba(21,16,14,.55)");
  path(ctx,POST,linear(ctx,[-9,0],[9,0],[[0,"#2d2724"],[.38,"#695544"],[.55,"#a18662"],[.72,"#645441"],[1,"#332d27"]]),"#937b5b");
  grain(ctx,POST,texture);
  stroke(ctx,[[-4,-10],[1,-8],[5,-10]],"#c1a580",1.4);
  stroke(ctx,[[-4,57],[1,60],[5,57]],"#ad926b",1.2);
  stroke(ctx,[[-8,66],[1,68],[8,66]],"#896d4d",1.3);
}

export function hingedSeat(ctx,state,seat,texture) {
  const edge=rubbedEdge(state,seat);
  stroke(ctx,[[-11,47],[-12,26],[-8,11]],"#34271f",5);
  stroke(ctx,[[11,48],[10,27],[7,15]],"#63503b",4);
  ctx.save();
  ctx.translate(0,23);
  ctx.rotate(seat.angle);
  path(ctx,FOLD,"#634530",edge);
  path(ctx,PANEL,"#75543b","#a88359");
  grain(ctx,FOLD,texture);
  stroke(ctx,[[-10,-10],[-10,-36],[-6,-40],[2,-42],[8,-39]],"#473426",1);
  stroke(ctx,[[-16,-4],[-5,-2],[13,-4]],"#ae895e",1.7);
  ctx.restore();
  rivet(ctx,-10,23,2.9);
  rivet(ctx,10,23,2.9);
  if (seat.interactive) lampGlow(ctx,-9,17,15,.25);
}

function carriage(ctx,edge) {
  for (const x of [-17,14]) {
    oval(ctx,x,16,4.3,4.3,"#2e2926");
    rivet(ctx,x,16,2.5);
  }
  path(ctx,STAND,"#594432",edge);
  stroke(ctx,[[-22,13],[-8,13],[17,11]],"#9f8060",1.5);
}

export function theatreLamp(ctx,state,prop,texture,opening=1,emit=wick) {
  emit(ctx,15,-15,210,1.35*opening);
  const edge=rubbedEdge(state,prop);
  lampGlow(ctx,13,-14,40,.53*opening);
  carriage(ctx,edge);
  path(ctx,HULL,linear(ctx,[-16,-15],[12,12],[[0,"#a88a62"],[.37,"#65503e"],[.7,"#45352b"],[1,"#9c7950"]]),edge);
  grain(ctx,HULL,texture);
  stroke(ctx,[[-13,-5],[-21,-13],[-24,-11],[-26,-6],[-23,0],[-17,3]],"#3c302a",4.6);
  stroke(ctx,[[-13,-6],[-21,-14],[-24,-11],[-25,-7]],"#b5966c",1.7);
  path(ctx,HOOD,"#4f3e31",edge);
  grain(ctx,HOOD,texture);
  oval(ctx,14,-15,5,8,"#cc9e66");
  oval(ctx,15,-15,3.1,5.8,"#f4cc85");
  oval(ctx,16,-14,1.2,3.3,"#ffe6a9");
  stroke(ctx,[[-8,-23],[0,-25],[8,-23]],"#b19773",1.2);
  rivet(ctx,-5,-10,2.1);
}
