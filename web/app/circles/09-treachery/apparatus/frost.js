import { frostIce } from "./outlines.js";
import { grain, oval, path, rivet, stroke } from "../../../scenery/kit/material.js";
import { rope, timber } from "../../../scenery/kit/workshop.js";
import { beam, lantern, leaf, peg, witness } from "../../06-heresy/apparatus/archive.js";
import { bell, bench, iceSlab, tail } from "./dock.js";

const ICE=new Path2D(frostIce.svg);

function pane(ctx,p,t,thread,back) {
  ctx.save();ctx.translate(p.x,p.y);
  path(ctx,ICE,`rgba(149,163,173,${.12+.73*p.angle})`,"#a6adb0");grain(ctx,ICE,t);
  const alpha=(1-p.angle)*(.33+.60*Number(back));
  stroke(ctx,[[-23,2],[-8,2+thread],[4,3+thread],[22,1]],`rgba(72,58,49,${alpha})`,2.2);
  for(let i=0;i<6;i++){
    const x=-17+i*7,y=-23+(i*13)%32;
    stroke(ctx,[[x,y],[x+5,y+7],[x+3,y+13]],`rgba(231,231,212,${.78*p.angle})`,1.1);
    stroke(ctx,[[x+5,y+7],[x+8,y+5]],`rgba(220,226,213,${p.angle})`,.8);
  }
  ctx.restore();
}

export function frostWindow(ctx,s,t) {
  const [lamp,iris,strip,pin,clip,bronze,...panes]=s.props;
  if(panes.length!==5)return;
  bench(ctx,269,708,416,t);timber(ctx,[355,335],[608,300],6,t);
  rope(ctx,[[649,202],[bronze.x,bronze.y-18]],1.6);bell(ctx,bronze,t);
  leaf(ctx,s,strip,t,false);peg(ctx,clip);
  for(let i=0;i<3;i++) {
    if(!(Math.round(s.shadowX)&(1<<i)))continue;
    const x=strip.x-15+i*9,y=strip.y+2;
    stroke(ctx,[[x,y+4],[x+3,y-i*2],[x+6,y-2+i]],"#725e4e",1.4);
  }
  for(const p of panes) {
    pane(ctx,p,t,s.targetX*3.8,strip.state===2);
    rivet(ctx,p.x-8,p.y+23,2.2);
  }
  beam(ctx,[lamp.x,lamp.y],[lamp.x,295],.47,4+s.gate*13);
  lantern(ctx,s,lamp,t);
  iceSlab(ctx,[285,276,72,6],t);rivet(ctx,iris.x,iris.y,5);tail(ctx,s,iris);
  oval(ctx,pin.x,pin.y,5,9,"#877b69");witness(ctx,pin);
}
