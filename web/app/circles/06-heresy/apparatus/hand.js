import { handPane, handCover } from "./outlines.js";
import { grain, oval, path, rivet, stroke } from "../../../scenery/kit/material.js";
import { timber } from "../../../scenery/kit/workshop.js";
import { sightRule } from "./survey-art.js";
import { desk, imprint, leaf, peg, slate, witness } from "./archive.js";

const PANE=new Path2D(handPane.svg);
const COVER=new Path2D(handCover.svg);

function burnedBook(ctx,p,t) {
  ctx.save();ctx.translate(p.x,p.y);
  path(ctx,COVER,"#544840","#9c8269");grain(ctx,COVER,t);
  for(let i=0;i<5;i++) {
    stroke(ctx,[[-34,-12+i*6],[-24,-15+i*6],[-13,-13+i*6],[-4,-9+i*6]],"#a78b6d",1);
    stroke(ctx,[[7,-9+i*6],[15,-13+i*6],[24,-14+i*6],[31,-13+i*6]],"#a78b6d",1);
  }
  stroke(ctx,[[1,-16],[-1,-2],[1,17]],"#332c29",2.6);ctx.restore();
}

function smearedGlass(ctx,s,glass,t) {
  const x=s.props[2].x,y=336;
  ctx.save();ctx.translate(x,y);ctx.rotate(glass.angle*.18);
  const glare=s.shadowX;
  path(ctx,PANE,`rgba(92,92,86,${.40+glare*.24})`,"#bab5a2");
  grain(ctx,PANE,t);
  stroke(ctx,[[-32,-25],[-13,-24],[17,-26]],"#d9ccad",1.2);
  stroke(ctx,[[-27,19],[-14,8],[5,-19]],`rgba(241,222,186,${.14+.78*glare})`,4);
  imprint(ctx,-4,-1,.15+.76*s.targetX);ctx.restore();
}

export function promptersHand(ctx,s,t) {
  sightRule(ctx,s,8,t);
  const [glass,sheet,cart,proof,mortise,book,mark,guide]=s.props;
  if(!guide)return;
  desk(ctx,[286,701,406],t);slate(ctx,[397,375,263,13],t);
  for(let x=416;x<=647;x+=22)stroke(ctx,[[x,378],[x+2,384]],"#b89c7f",.9);
  burnedBook(ctx,book,t);imprint(ctx,guide.x,guide.y,.88,true);
  peg(ctx,mortise);leaf(ctx,s,sheet,t,false);
  timber(ctx,[cart.x-15,383],[cart.x-11,343],5,t);smearedGlass(ctx,s,glass,t);
  imprint(ctx,mark.x,mark.y,s.targetX,true);rivet(ctx,glass.x,glass.y,4.5);
  for(const dx of [-12,12])oval(ctx,cart.x+dx,cart.y,4.3,4.3,"#6f604c");
  stroke(ctx,[[cart.x-16,cart.y-3],[cart.x+18,cart.y-3]],"#b99b71",4.3);
  imprint(ctx,proof.x,proof.y,proof.interactive?.91:.25);witness(ctx,proof);
}
