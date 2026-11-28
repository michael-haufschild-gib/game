import { foundryPig, foundryWedge, foundrySlip } from "./outlines.js";
import { grain, linear, oval, path, placement, rivet, rubbedEdge, stroke } from "../../../scenery/kit/material.js";
import { ironWheel, timber } from "../../../scenery/kit/workshop.js";

const brass = [[0,"#6a5139"],[.14,"#bda16d"],[.27,"#947b4e"],[.6,"#675639"],[.86,"#483a2e"],[1,"#b39966"]];
const iron = [[0,"#47423b"],[.18,"#948e7b"],[.38,"#67645c"],[.72,"#403e3b"],[1,"#a0947b"]];
const pig = new Path2D(foundryPig.svg);
const wedge = new Path2D(foundryWedge.svg);
const slip = new Path2D(foundrySlip.svg);

export function alloy(ctx,shape,texture,edge,bronze=false) {
  path(ctx,shape,linear(ctx,[-9,-10],[12,14],bronze?brass:iron),edge);
  grain(ctx,shape,texture);
}

export function ingot(ctx,state,p,texture,bronze=false) {
  placement(ctx,p,()=>{
    ctx.rotate(p.angle);
    alloy(ctx,pig,texture,rubbedEdge(state,p),bronze);
    for (const dx of [-14,14]) {
      oval(ctx,dx,-11,4,3.2,"#9b876a"); oval(ctx,dx,-11,2.2,1.7,"#312b25");
    }
    stroke(ctx,[[-23,5],[-9,8],[10,7],[25,5]],bronze?"#c3a574":"#969181",1.1);
    if (bronze) stroke(ctx,[[-18,-7],[-12,-2],[14,-3],[19,-8]],"#4b3828",1.4);
  });
}

export function shoe(ctx,state,p,texture) {
  placement(ctx,p,()=>alloy(ctx,wedge,texture,rubbedEdge(state,p)));
}

export function receipt(ctx,state,p,texture,revealed=true) {
  if (!revealed) return;
  placement(ctx,p,()=>{
    path(ctx,slip,"#c7b691",rubbedEdge(state,p)); grain(ctx,slip,texture);
    for (let i=0;i<3;i++) stroke(ctx,[[-10,-5+i*3],[-3,-4+i*3],[6-i,-5+i*3]],"#76624a",.95);
    oval(ctx,7,4,3.1,2.7,"#824c38"); oval(ctx,7,3.7,1,1.1,"#b07c57");
  });
}

export function wheels(ctx,state,p,texture) {
  const turn=p.x*.11;
  ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.angle);
  timber(ctx,[-32,-4],[32,-4],7,texture);
  ironWheel(ctx,-20,2,turn); ironWheel(ctx,20,2,turn);
  stroke(ctx,[[-32,-5],[-33,-12],[-27,-14]],rubbedEdge(state,p),2);
  ctx.restore();
}
export function tiltingBeam(ctx,p,left,right,width,texture) {
  const slope=Math.tan(p.angle);
  timber(ctx,[left,p.y+(left-p.x)*slope],[right,p.y+(right-p.x)*slope],width,texture);
  rivet(ctx,p.x,p.y,3.7);
}
export function graduations(ctx,x,y,n,dx,dy) {
  for(let i=0;i<n;i++) {
    const px=x+i*dx,py=y+i*dy;
    stroke(ctx,[[px,py],[px+(dy?4:0),py+(dx?4:0)]],"#bfac85",i%3===0?1.6:.65);
  }
}
