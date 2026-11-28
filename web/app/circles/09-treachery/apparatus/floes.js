import { floesShoe } from "./outlines.js";
import { grain, oval, path, placement, rivet, rubbedEdge, stroke } from "../../../scenery/kit/material.js";
import { rope } from "../../../scenery/kit/workshop.js";
import { peg, witness } from "../../06-heresy/apparatus/archive.js";
import { bench, iceSlab, weight } from "./dock.js";

const SHOE=new Path2D(floesShoe.svg);

function frostFace(ctx,p,t,box) {
  ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.angle);
  iceSlab(ctx,box,t);ctx.restore();
}

export function twoEndedCrack(ctx,s,t) {
  const [cork,lead,shoe,line,main,loose,seat,lip]=s.props;
  if(!lip)return;
  bench(ctx,257,716,419,t);
  ctx.fillStyle="rgba(36,53,65,.64)";ctx.fillRect(259,374,452,38);
  for(let i=0;i<11;i++)stroke(ctx,[[273+i*38,390+(i%3)*5],[283+i*38,389+(i%3)*5]],"#657883",.9);
  frostFace(ctx,main,t,[-125,0,263,13]);frostFace(ctx,loose,t,[-50,0,97,12]);
  rope(ctx,[[260,386],[cork.x-11,cork.y+1],[cork.x,cork.y]],1.2);
  oval(ctx,cork.x,cork.y,10,6,"#b39875");stroke(ctx,[[cork.x-5,cork.y-2],[cork.x+5,cork.y]],"#6f5b48",1.25);
  weight(ctx,s,lead,t);peg(ctx,lip);
  placement(ctx,shoe,()=>{path(ctx,SHOE,"#ad7959",rubbedEdge(s,shoe));grain(ctx,SHOE,t);});
  rope(ctx,[[713,322],[700,348],[line.x,line.y],[seat.x,seat.y]],2.4);
  rivet(ctx,line.x,line.y,3.8);witness(ctx,line);
}
