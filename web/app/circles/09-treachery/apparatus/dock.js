import { dockBlock, dockBell } from "./outlines.js";
import { controlLine } from "../../../scenery/kit/control-lines.js";
import { grain, linear, oval, path, placement, rivet, rubbedEdge, stroke } from "../../../scenery/kit/material.js";
import { rope, timber } from "../../../scenery/kit/workshop.js";
import { treacheryReach } from "./handling.js";

const BLOCK=new Path2D(dockBlock.svg);
const BELL=new Path2D(dockBell.svg);
const METAL=[[0,"#cab99c"],[.20,"#8b8e89"],[.53,"#5c676c"],[.78,"#3e414a"],[1,"#a09886"]];

export function iceSlab(ctx,box,t) {
  const [x,y,w,h]=box;
  ctx.save();ctx.translate(x,y);
  const floe=new Path2D();
  floe.moveTo(0,3);floe.lineTo(8,-2);floe.lineTo(w*.43,1);floe.lineTo(w-4,-2);
  floe.lineTo(w,4);floe.lineTo(w-1,h-2);floe.lineTo(w*.71,h+2);floe.lineTo(4,h);floe.closePath();
  const ice=linear(ctx,[0,-2],[w*.7,h],[[0,"#879097"],[.30,"#596771"],[.59,"#4a545e"],[1,"#343c46"]]);
  path(ctx,floe,ice,"#acb3ae");grain(ctx,floe,t);
  stroke(ctx,[[3,3],[w*.32,4],[w*.56,2],[w-6,2]],"rgba(214,220,204,.77)",1.15);
  stroke(ctx,[[w*.24,3],[w*.32,h*.60],[w*.43,h*.49],[w*.5,h-.5]],"#a2a8a6",.8);
  ctx.restore();
}

export function bench(ctx,x,right,y,t) {
  timber(ctx,[x+8,y+2],[x+13,422],8,t);timber(ctx,[right-12,y+2],[right-15,422],9,t);
  iceSlab(ctx,[x,y,right-x,8],t);
}

export function weight(ctx,s,p,t) {
  placement(ctx,p,()=>{
    path(ctx,BLOCK,linear(ctx,[-13,-9],[12,10],METAL),rubbedEdge(s,p));grain(ctx,BLOCK,t);
    stroke(ctx,[[-7,-7],[-6,8]],"#4e4541",2.4);stroke(ctx,[[7,-8],[8,8]],"#84776c",1.7);
  });
}

export function bell(ctx,p,t) {
  placement(ctx,p,()=>{
    ctx.rotate(p.angle);
    path(ctx,BELL,linear(ctx,[-23,-15],[22,14],[[0,"#928373"],[.28,"#a19174"],[.61,"#625f61"],[1,"#a98e70"]]),"#c3b39b");
    grain(ctx,BELL,t);oval(ctx,0,12,20.5,3.4,"#39363a");
    stroke(ctx,[[-10,-4],[-5,-3],[8,-4]],"#c3ac8d",1.3);rivet(ctx,0,-20,2.4);
  });
}

export function tail(ctx,s,p) {
  const grip=treacheryReach(s.scene,p);
  if(grip.x===p.x&&grip.y===p.y)return;
  rope(ctx,controlLine(s.scene,p,grip),1.3);
  stroke(ctx,[[grip.x-6,grip.y-2],[grip.x+6,grip.y+1]],"#51483e",4.2);
  stroke(ctx,[[grip.x-5,grip.y-3],[grip.x+5,grip.y]],rubbedEdge(s,p),1.1);
}

export function silver(ctx,s,p,hub,t) {
  timber(ctx,[hub.x-8,417],[hub.x,hub.y],6,t);
  ctx.save();ctx.translate(hub.x,hub.y);ctx.rotate(p.angle);
  stroke(ctx,[[-34,2],[34,2]],"#665e55",6);stroke(ctx,[[-32,0],[33,-.7]],"#c6c8b9",3.2);
  stroke(ctx,[[-23,-1],[-7,-2]],"#eee7cd",1.2);rivet(ctx,0,0,3.4);ctx.restore();tail(ctx,s,p);
}
