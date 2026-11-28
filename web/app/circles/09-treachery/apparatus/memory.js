import { memoryBowl as bowlOutline } from "./outlines.js";
import { linear, oval, path, stroke } from "../../../scenery/kit/material.js";

const BOWL=new Path2D(bowlOutline.svg);
const MIRROR=new Path2D("M-40-9Q-12-21 15-17Q34-17 41-11Q33 0 5 5Q-21 8-40-9Z");
const GIRL=new Path2D("M-9 8L-7-2Q-10-8-6-10Q-3-14 1-12Q5-11 4-8L6-7 4-5 2-3 8 0 8 8Z");

function kitchen(ctx,time) {
  if(time===null) {
    ctx.fillStyle="#3a3e40";ctx.fillRect(-48,-22,96,38);
    stroke(ctx,[[-31,-15],[-31,-3],[-19,-3],[-19,-15],[-31,-15]],"#51514d",.8);
    stroke(ctx,[[-11,4],[29,3]],"#53524f",2.2);
    return;
  }
  ctx.fillStyle="#8c7258";ctx.fillRect(-48,-22,96,38);
  ctx.fillStyle="#d5b48a";ctx.fillRect(-31,-15,12.5,13);
  stroke(ctx,[[-24,-15],[-24,-2]],"#665244",1.3);
  stroke(ctx,[[-31,-9],[-19,-9]],"#84684d",1.1);
  ctx.save();ctx.translate(1,-3);path(ctx,GIRL,"#58453b");ctx.restore();
  const hand=Math.sin(time*1.15)*2;
  stroke(ctx,[[5,-4],[10,0],[15+hand,-2]],"#c09772",2.3);
  stroke(ctx,[[9,1],[20,0],[23,1]],"#3c332d",2.3);
  stroke(ctx,[[-11,4],[29,3]],"#ac8a66",3.6);
  oval(ctx,18+hand,-.8,3,1.2,"#dac4a1");
}

export function memoryBowl(ctx,p,light,time,imageShift=0) {
  ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.angle);
  path(ctx,BOWL,linear(ctx,[-45,-10],[39,18],[[0,"#847e73"],[.32,"#aaa49a"],[.60,"#787c7b"],[1,"#53585d"]]),"#c3b8a4");
  path(ctx,MIRROR,"#49515b","#b9b7a7");
  ctx.save();ctx.clip(MIRROR);ctx.translate(Math.max(-80,Math.min(80,imageShift)),0);
  ctx.translate(0,-10);ctx.scale(-1,-1);
  ctx.globalAlpha*=Math.max(0,Math.min(1,light));
  kitchen(ctx,time);ctx.restore();
  stroke(ctx,[[-37,-11],[-19,-16],[9,-18]],"#ded5bc",1.1);
  ctx.restore();
}

export function witnessImage(ctx,p,strength,time) {
  ctx.save();ctx.translate(p.x,p.y);
  const pane=new Path2D("M-18-8Q-3-14 14-9L17 7Q1 13-17 7Z");
  path(ctx,pane,"#4e5556","#b8b8a7");ctx.clip(pane);
  ctx.globalAlpha*=Math.max(0,Math.min(1,strength));
  ctx.scale(.43,.54);kitchen(ctx,time);ctx.restore();
}
