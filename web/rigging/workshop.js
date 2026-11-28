import { grain, lampGlow, linear, oval, path, rivet, stroke } from "./material.js";
import { layHemp } from "./rain-stock.js";
import { fittedPrint,sheavePrint } from "./salvaged.js";

export function rope(ctx, points, thickness = 2.7) {
  stroke(ctx,points,"#413831",thickness+.85);
  if(layHemp(ctx,points,thickness+.18))return;
  stroke(ctx,points,"#a48a67",thickness);
  stroke(ctx,points,"#d0ae76",.63);
}

export function timber(ctx,start,end,width,texture) {
  const dx=end[0]-start[0],dy=end[1]-start[1];
  const length=Math.hypot(dx,dy), half=width/2;
  ctx.save();
  ctx.translate(...start);
  ctx.rotate(Math.atan2(dy,dx));
  const slab=new Path2D();
  slab.moveTo(0,-half);
  slab.lineTo(length*.61,-half+.75);
  slab.lineTo(length-2,-half-1.1);
  slab.lineTo(length,-half+2.2);
  slab.lineTo(length-.9,half);
  slab.lineTo(length*.32,half-.3);
  slab.lineTo(1,half+1);
  slab.closePath();
  path(ctx,slab,linear(ctx,[0,-half],[0,half],[[0,"#a48760"],[.13,"#7f6245"],[.62,"#594331"],[.9,"#413226"],[1,"#2d251e"]]),"#8b7153");
  if(fittedPrint(ctx,"oak-beam",slab,[0,-half-1.1,length,width+2.2])){
    ctx.restore();return;
  }
  grain(ctx,slab,texture);
  stroke(ctx,[[3,-half*.4],[length*.22,-half*.3],[length*.32,-half*.56],[length-3,-half*.22]],"#a78257",.7);
  stroke(ctx,[[length*.12,half*.43],[length*.43,half*.5],[length*.66,half*.13]],"#3c2e22",1);
  ctx.restore();
}

export function ironWheel(ctx,x,y,turn) {
  ctx.save();
  ctx.translate(x,y);
  ctx.rotate(turn);
  if(sheavePrint(ctx,10)){ctx.restore();return;}
  oval(ctx,0,0,10,10,"#2c2621");
  oval(ctx,0,0,8.2,8.2,"#947a58");
  oval(ctx,0,0,6.4,6.4,"#43392e");
  for (let i=0;i<3;i++) {
    ctx.rotate(Math.PI*2/3);
    stroke(ctx,[[0,0],[5.8,0]],"#b3996e",1.6);
  }
  rivet(ctx,0,0,2.2);
  ctx.restore();
}

export function notch(ctx,x,y) {
  stroke(ctx,[[x,y-3],[x+4,y],[x,y+3]],"#d3bb8c",1.8);
  stroke(ctx,[[x+6,y],[x+12,y]],"#b69768",1.3);
}

export function accessLanding(ctx,prop,texture) {
  const x=prop.x,y=prop.y;
  timber(ctx,[x-31,y+10],[x+42,y+8],9,texture);
  timber(ctx,[x+40,y+12],[x+41,422],7,texture);
  timber(ctx,[x-7,y+14],[x+38,Math.min(y+58,419)],6,texture);
  stroke(ctx,[[x+25,y+3],[x+25,y-25],[x+42,y-26]],"#78644b",3);
  if (prop.interactive) lampGlow(ctx,x,y-2,26,.36);
  notch(ctx,x-7,y+4);
}
