import { clerkBody, clerkHead, clerkHand } from "./outlines.js";
import { grain, oval, path, placement, rivet, rubbedEdge, stroke } from "../../../scenery/kit/material.js";
import { timber } from "../../../scenery/kit/workshop.js";
import { sightRule } from "./survey-art.js";
import { beam, desk, lantern, peg, slate, witness } from "./archive.js";

const BODY=new Path2D(clerkBody.svg);
const HEAD=new Path2D(clerkHead.svg);
const HAND=new Path2D(clerkHand.svg);

function silhouette(ctx,x,y,scale,shade) {
  ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);path(ctx,BODY,shade);
  path(ctx,HEAD,shade);path(ctx,HAND,shade);ctx.restore();
}

function cutout(ctx,s,p,t) {
  placement(ctx,p,()=>{
    path(ctx,BODY,"#493d3d",rubbedEdge(s,p));grain(ctx,BODY,t);
    path(ctx,HEAD,"#726254","#b7a18a");path(ctx,HAND,"#44383a","#a4876e");
    rivet(ctx,-4,-28,2.1);stroke(ctx,[[7,-6],[14,-17],[24,-18],[31,-23]],"#ac8d6e",3.8);
    stroke(ctx,[[-7,13],[-11,31],[-17,36]],"#463a38",4);
  });
}

function chair(ctx,s,p,t) {
  const {x,y}=p;
  timber(ctx,[x-11,y-18],[x-9,y+25],5,t);timber(ctx,[x+12,y-5],[x+14,y+24],5,t);
  timber(ctx,[x-16,y-3],[x+17,y-3],7,t);
  stroke(ctx,[[x-11,y-18],[x-8,y-27],[x-14,y-35]],rubbedEdge(s,p),2.1);
}

export function clerk(ctx,s,t) {
  sightRule(ctx,s,10,t);
  const [lamp,figure,seat,cuff,h,r,ih,ir,pin,eye]=s.props;
  if(!eye)return;
  desk(ctx,[279,715,416],t);
  for(let i=0;i<5;i++){
    const x=371+i*48,y=291+(i%2)*5;
    slate(ctx,[x-14,y-26,29,42],t);silhouette(ctx,x,y,.34,"#271f22");
  }
  slate(ctx,[636,206,83,142],t);
  const projectedScale=(365-h.y)/50;
  silhouette(ctx,673,365,Math.max(.2,projectedScale),"rgba(25,20,24,.54)");
  for(const p of [ih,ir])stroke(ctx,[[647,p.y],[660,p.y-1],[689,p.y]],"#c4ab91",1.4);
  beam(ctx,[lamp.x,lamp.y],[h.x,h.y],.44);beam(ctx,[lamp.x,lamp.y],[r.x,r.y],.31);
  beam(ctx,[seat.x,359],[eye.x,eye.y],.28);peg(ctx,pin);
  cutout(ctx,s,figure,t);chair(ctx,s,seat,t);lantern(ctx,s,lamp,t);
  stroke(ctx,[[689,277],[cuff.x+3,275],[705,281]],"#b59984",3);witness(ctx,cuff);
  oval(ctx,eye.x,eye.y,2.4,2.4,"#baa77f");
}
