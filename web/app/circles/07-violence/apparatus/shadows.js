import { hand } from "./outlines.js";
import { grain, linear, oval, path, stroke } from "../../../scenery/kit/material.js";

const PROFILE=new Path2D("M-15 0 -18-2 -16-18 -11-30 -9-39 -12-47 -11-52 -7-55 -2-56 3-54 6-50 6-47 10-44 7-42 6-38 2-36 4-33 9-27 3-19 1-14 0-3 4 0 4 2 -4 1 -8-1 -9-13 -13-2Z");
const HAND=new Path2D(hand.svg);
const SKIFF=new Path2D("M-18-3Q-9 0 12-2L19-7 18-3 13 4 3 6 -9 5 -16 2Z");

export function castHand(ctx,[x,y],size,turn,colour,edge) {
  ctx.save();ctx.translate(x,y);ctx.scale(size,size);ctx.rotate(turn);
  path(ctx,HAND,colour,edge);
  if(edge)stroke(ctx,[[-6,3],[-1,-1],[4,-2]],"#8e7a67",.75);
  ctx.restore();
}

export function skiff(ctx,x,y,size,colour){
  ctx.save();ctx.translate(x,y);ctx.scale(size,size);
  path(ctx,SKIFF,colour);
  stroke(ctx,[[-7,-2],[-4,-8],[1,-7],[4,-3]],colour,2.3);
  oval(ctx,-4,-9,2.3,2.2,colour);
  ctx.restore();
}

export function witnessShadow(ctx,x,y,size,fall,alpha=.58){
  ctx.save();ctx.globalAlpha*=alpha;ctx.translate(x,y);ctx.scale(size,size);
  const tone="#362e2b",hand=[18+3*fall,-44+17*fall];
  path(ctx,PROFILE,tone);
  stroke(ctx,[[-2,-34],[8,-37+fall*5],hand],tone,4.6);
  stroke(ctx,[[hand[0]-1,hand[1]],[hand[0]+3,hand[1]-3],[hand[0]+1,hand[1]-5]],tone,2);
  stroke(ctx,[[hand[0]+1,-64],[hand[0]+1,hand[1]],[hand[0]+4,hand[1]+12]],tone,1.3);
  stroke(ctx,[[-5,-32],[-10,-25],[-2,-20]],tone,3.8);
  ctx.restore();
}

export function muslin(ctx,x,y,w,h,texture){
  const shape=new Path2D();
  shape.moveTo(x,y);shape.lineTo(x+w*.45,y+2);shape.lineTo(x+w,y-2);shape.lineTo(x+w-2,y+h);
  shape.lineTo(x+w*.58,y+h-2);shape.lineTo(x+w*.21,y+h+1);shape.lineTo(x+2,y+h-2);shape.closePath();
  path(ctx,shape,linear(ctx,[x,y],[x+w,y+h],[[0,"#887964"],[.35,"#a18c71"],[1,"#6d5b4b"]]),"#a48b6d");grain(ctx,shape,texture);
  stroke(ctx,[[x+1,y+4],[x+w*.42,y+6],[x+w-2,y+2]],"#b49c80",1.3);
  for(const n of [.13,.34,.58,.76,.91]){
    stroke(ctx,[[x+w*n,y+9],[x+w*n-2,y+h*.4],[x+w*n+1,y+h-4]],"rgba(72,55,44,.25)",1);
  }
}

export function oldScene(ctx,state,x,y,scale,texture){
  const phase=state.reducedMotion?.64:(state.time*.18)%1;
  const fall=phase<.77?Math.min(1,Math.max(0,(phase-.3)/.35)):Math.max(0,(1-phase)/.23);
  ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
  muslin(ctx,-64,-81,128,83,texture);
  witnessShadow(ctx,-36,-7,.84,fall,.65);
  skiff(ctx,27,-8,.77,"#584b41");
  castHand(ctx,[17,-16],.45,-.2,"#55483d");
  ctx.fillStyle="rgba(48,43,40,.66)";
  ctx.fillRect(-.5,-78,35,10+50*fall);
  ctx.restore();
}
