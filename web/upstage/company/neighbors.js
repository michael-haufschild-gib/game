import { drawPuppet } from "../../company/puppet.js";
import { stroke } from "../../company/drawing.js";
import { firstLine,otherLine,lineAt,writersPose } from "./writing.js";
import { post,landing,polygon } from "./hands.js";
import { figure } from "./paper.js";

function mark(ctx,line,amount) {
  if(amount<=0)return;
  const count=Math.ceil(amount*(line.length-1));
  stroke(ctx,[...line.slice(0,count),lineAt(line,amount)],"#51483e",.84);
}

export function commonHand(ctx,cue,room) {
  const p=writersPose(room,cue);
  stroke(ctx,[[99,-88],[96,-36],[96,0]],"#78605c",1.35);
  stroke(ctx,[[93,0],[95,33],[38,2]],"#826b62",2.5);
  post(ctx,-50,0,21);post(ctx,51,0,27);landing(ctx,-56,99,0);
  post(ctx,-20,-24,23);post(ctx,22,-23,22);
  landing(ctx,-25,26,-25,3);
  drawPuppet(ctx,"neri",p.neri);
  polygon(ctx,p.corners,"#d8c4a5","#99836d");
  mark(ctx,firstLine,p.first);mark(ctx,otherLine,p.other);
  figure(ctx,p.near);figure(ctx,p.far);
  const [x,y]=p.pen;
  stroke(ctx,[[x,y],[x-5.5,y-13]],"#8b6447",1.25);
  polygon(ctx,[[x-2,y-6],[x-7.5,y-13],[x-7,y-17],[x-4.6,y-13]],"#bdaf97");
}
