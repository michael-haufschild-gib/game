import { grain, linear, oval, path, placement, rivet, stroke } from "../../../scenery/kit/material.js";
import { leaf, peg, witness } from "../../06-heresy/apparatus/archive.js";
import { timber } from "../../../scenery/kit/workshop.js";
import { bench, iceSlab, tail } from "./dock.js";
import { stickOutline, stickWidths } from "./outlines.js";

function stick(ctx,props,id,t) {
  const p=props[id],w=stickWidths[id];
  placement(ctx,p,()=>{
    ctx.rotate(p.angle);
    const [a,...rest]=stickOutline(id),bar=new Path2D();
    bar.moveTo(...a);for(const corner of rest)bar.lineTo(...corner);bar.closePath();
    path(ctx,bar,linear(ctx,[-w,-8],[w,6],[[0,"#857966"],[.39,"#aca28d"],[.81,"#777a71"],[1,"#554e46"]]),"#c0b397");
    grain(ctx,bar,t);
    for(let i=0;i<Math.floor(w/4);i++){
      const x=-w+6+i*7;stroke(ctx,[[x,2],[x,-3],[x+3,-1],[x+4,-4]],"#4e463f",1.2);
    }
  });
}

function impression(ctx,s,p) {
  const mask=Math.round(s.shadowX);
  for(let i=0;i<5;i++) {
    if(!(mask & (1<<i)))continue;
    const y=p.y-12+i*5;
    stroke(ctx,[[p.x-13,y],[p.x-9,y-1],[p.x-6,y],[p.x+1,y-1],[p.x+9,y]],"#493c39",1.15);
  }
}

export function livingLine(ctx,s,t) {
  const [,,,,,tissue,edge,proof,...slots]=s.props;
  if(slots.length!==6)return;
  bench(ctx,266,721,416,t);iceSlab(ctx,[450,252,233,147],t);
  timber(ctx,[270,405],[272,264],6,t);timber(ctx,[425,405],[426,264],6,t);
  for(const y of [296,351,402])timber(ctx,[266,y],[429,y],5,t);
  for(let i=0;i<5;i++){
    const p=slots[i];
    stroke(ctx,[[p.x-stickWidths[i],p.y-3],[p.x+stickWidths[i]-1,p.y-4]],"#383d41",6);
    peg(ctx,p);stick(ctx,s.props,i,t);
  }
  leaf(ctx,s,tissue,t,false);leaf(ctx,s,proof,t,false);impression(ctx,s,proof);
  stroke(ctx,[[edge.x-15,edge.y],[edge.x+18,edge.y+s.feederDepth*.22]],"#bfac8a",4.7);
  rivet(ctx,edge.x,edge.y,3.2);tail(ctx,s,edge);
  oval(ctx,slots[5].x,slots[5].y,2,2,"#d0c6ab");witness(ctx,proof);
}
