import { scripturesSilver } from "./outlines.js";
import { linear, oval, path, rivet, rubbedEdge, stroke } from "../../../scenery/kit/material.js";
import { timber } from "../../../scenery/kit/workshop.js";
import { beam, desk, leaf, peg, slate, tail, witness } from "./archive.js";

const SILVER = new Path2D(scripturesSilver.svg);
const FIBRE = [[-10,-6],[-4,-9],[-3,-5],[0,-8],[3,-4],[8,-8],[10,-5]];

function mirror(ctx,s,p,hub,t) {
  timber(ctx,[hub[0]-8,406],hub,7,t);
  ctx.save();ctx.translate(...hub);ctx.rotate(p.angle);
  path(ctx,SILVER,linear(ctx,[-34,-4],[29,4],[[0,"#78675b"],[.24,"#a9a7a1"],[.43,"#f1ddbb"],[.62,"#8f9695"],[1,"#554a46"]]),rubbedEdge(s,p));
  stroke(ctx,[[-27,-1],[-16,-2],[-9,-1]],"#f6e3c0",1);
  rivet(ctx,0,0,4.1);ctx.restore();tail(ctx,s,p);
}

function imageOfPage(ctx,s,p,centre) {
  ctx.save();ctx.translate(centre.x,s.shadowX);ctx.rotate(p.angle);
  const upright=s.feederDepth>0;
  ctx.scale(upright?1:-1,Math.min(1.65,s.targetX));
  ctx.fillStyle=upright?"rgba(227,203,152,.70)":"rgba(182,155,135,.24)";
  ctx.fillRect(-14,-12,28,24);
  stroke(ctx,[[-11,-10],[-11,9]],"#806e58",2.5);
  stroke(ctx,FIBRE,"#695a4b",1.1);
  stroke(ctx,[[-6,3],[-1,1],[1,4],[8,3]],"#8c684c",1.3);
  ctx.restore();
}

export function scriptures(ctx,s,t) {
  const [one,two,tear,frame,order,tack,cloth,hit,end,book]=s.props;
  if(!book)return;
  desk(ctx,[268,718,406],t);slate(ctx,[636,289,59,72],t);
  leaf(ctx,s,book,t);leaf(ctx,s,order,t);witness(ctx,order);
  peg(ctx,tack);leaf(ctx,s,tear,t,false);
  stroke(ctx,FIBRE.map(([x,y])=>[tear.x+x,tear.y+y]),"#694c3f",1.4);
  const first=[418,356],second=[540,262],stop=hit.state===2?[hit.x,hit.y]:[end.x,end.y];
  beam(ctx,[book.x+17,book.y],first,.75);beam(ctx,first,stop,.85);
  if(hit.state===2)beam(ctx,stop,[end.x,end.y],.83);
  ctx.save();ctx.beginPath();ctx.rect(637,287,61,78);ctx.clip();imageOfPage(ctx,s,frame,cloth);ctx.restore();
  mirror(ctx,s,one,first,t);mirror(ctx,s,two,second,t);
  timber(ctx,[cloth.x,cloth.y],[frame.x,frame.y],5.4,t);rivet(ctx,frame.x,frame.y,4.3);
  oval(ctx,cloth.x,cloth.y,1.6,2,"#e4ca94");tail(ctx,s,frame);
}
