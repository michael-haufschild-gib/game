import { linear, path, rivet, stroke } from "./material.js";

const BRACE = new Path2D("M0 0 5-2 24 31 19 33Z");
const STAND = new Path2D("M0 0 5 0 7 12 -1 13Z");

export function woodenPlanks(ctx,left,right,top,bottom) {
  const step=(right-left)/6;
  for (let i=0;i<6;i++) {
    const x=left+i*step;
    ctx.fillStyle=linear(ctx,[x,0],[x+step,0],[[0,"#302921"],[.13,"#574838"],[.37,"#493d32"],[.91,"#3d332c"],[1,"#261f1c"]]);
    ctx.fillRect(x,top,step,bottom-top);
    stroke(ctx,[[x+2,top],[x+3,top+31],[x+1,bottom-9]],"#65533f",.7);
    stroke(ctx,[[x+step*.76,top+22],[x+step*.73,top+47],[x+step*.8,bottom-10]],"#352e27",1.1);
  }
}

export function skids(ctx,left,right,base) {
  for (const x of [left+3,right-8]) {
    ctx.save();
    ctx.translate(x,base);
    path(ctx,STAND,"#513c2b","#7e6548");
    ctx.restore();
  }
  ctx.save();
  ctx.translate(right-26,base-30);
  path(ctx,BRACE,"#65513c","#927657");
  rivet(ctx,2,2,1.4);
  rivet(ctx,20,28,1.4);
  ctx.restore();
}

export function tideScars(ctx,left,right,full) {
  const dry=["rgba(198,170,123,.42)","rgba(105,99,79,.55)","rgba(158,143,111,.42)"];
  for(let i=0;i<dry.length;i++) {
    const y=full+3+i*1.7;
    stroke(ctx,[[left,y],[left+11,y-.3],[left+25,y+.6],[right-18,y-1],[right-6,y]],dry[i],.65);
  }
}

export function pipeBands(ctx) {
  for (const x of [579,604]) {
    stroke(ctx,[[x,428],[x+2,431],[x+2,441],[x,445]],"#322b24",4.4);
    stroke(ctx,[[x,428],[x+2,431],[x+2,441]],"#b19870",1.1);
  }
}
