import { archiveSkin, archiveHand, archiveTurnip } from "./outlines.js";
import { controlLine } from "../../../scenery/kit/control-lines.js";
import { grain, lampGlow, linear, oval, path, placement, rivet, rubbedEdge, stroke } from "../../../scenery/kit/material.js";
import { theatreLamp } from "../../../scenery/fittings/footlight.js";
import { rope, timber } from "../../../scenery/kit/workshop.js";
import { heresyReach } from "./handling.js";

const SKIN = new Path2D(archiveSkin.svg);
const HAND = new Path2D(archiveHand.svg);
const TURNIP = new Path2D(archiveTurnip.svg);

export function slate(ctx, corners, texture) {
  const [x,y,w,h] = corners;
  ctx.save(); ctx.translate(x,y);
  const stone = new Path2D();
  stone.moveTo(0,4); stone.lineTo(5,-1); stone.lineTo(w*.53,1); stone.lineTo(w-4,-2);
  stone.lineTo(w,3); stone.lineTo(w-1,h); stone.lineTo(w*.65,h+2); stone.lineTo(2,h); stone.closePath();
  const shade = linear(ctx,[0,0],[w*.6,h],[[0,"#54473f"],[.34,"#302c2c"],[.71,"#423839"],[1,"#282128"]]);
  path(ctx,stone,shade,"#907768"); grain(ctx,stone,texture);
  stroke(ctx,[[2,5],[w*.37,4],[w-5,2]],"#b99d86",1.1);
  stroke(ctx,[[w*.15,h*.74],[w*.23,h*.62],[w*.26,h*.63],[w*.31,h*.43]],"#655755",.95);
  ctx.restore();
}

export function desk(ctx, bounds, texture) {
  const [x,right,y] = bounds;
  timber(ctx,[x+9,y+6],[x+16,423],8,texture);
  timber(ctx,[right-10,y+6],[right-6,423],9,texture);
  timber(ctx,[x+12,y+11],[x+44,Math.min(418,y+40)],5,texture);
  slate(ctx,[x,y,right-x,10],texture);
}

export function leaf(ctx,state,p,texture,ink=true) {
  placement(ctx,p,() => {
    path(ctx,SKIN,linear(ctx,[-18,-14],[20,14],[[0,"#cbb58f"],[.46,"#bca07b"],[.95,"#856c59"]]),rubbedEdge(state,p));
    grain(ctx,SKIN,texture);
    if (ink) {
      for (let i=0;i<4;i++) {
        const y=-7+i*4;
        stroke(ctx,[[-13,y],[-8,y-1],[-3,y+.5],[4,y-1.1],[11-(i%2)*4,y-.5]],"#665144",1);
      }
    }
    stroke(ctx,[[14,-16],[16,-5],[14,9]],"#d5bc94",.8);
  });
}

export function imprint(ctx,x,y,alpha,turnip=false) {
  ctx.save(); ctx.translate(x,y); ctx.globalAlpha=Math.max(0,Math.min(1,alpha));
  path(ctx,turnip?TURNIP:HAND,"#49372f","#765747");
  ctx.restore();
}

export function beam(ctx, start, end, strength, width=4) {
  if (strength<=0.008) return;
  const a=Math.min(1,strength);
  stroke(ctx,[start,end],`rgba(223,178,113,${a*.09})`,width+3.2);
  stroke(ctx,[start,end],`rgba(248,210,145,${a*.39})`,width*.44);
}

export function lantern(ctx,state,p,texture,left=false) {
  placement(ctx,p,() => {
    if(left) ctx.scale(-1,1);
    ctx.translate(-16,14); theatreLamp(ctx,state,p,texture);
  });
}

export function peg(ctx,p) {
  if(!p?.visible) return;
  oval(ctx,p.x+1,p.y+1,5.2,4,"#302122");
  rivet(ctx,p.x,p.y,3.3);
}

export function tail(ctx,state,p) {
  const end=heresyReach(state.scene,p);
  if(end.x===p.x && end.y===p.y) return;
  rope(ctx,controlLine(state.scene,p,end),1.35);
  stroke(ctx,[[end.x-6,end.y-1],[end.x+6,end.y+1]],"#4b3529",4.6);
  stroke(ctx,[[end.x-5,end.y-2],[end.x+4,end.y]],rubbedEdge(state,p),1.3);
}

export function witness(ctx,p) {
  lampGlow(ctx,p.x,p.y,p.interactive?26:13,p.interactive?.49:.08);
}
