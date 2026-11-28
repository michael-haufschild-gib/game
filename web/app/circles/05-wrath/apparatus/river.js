import { hull, gunwale, clamp } from "./outlines.js";
import { grain, linear, oval, path, rivet, stroke } from "../../../scenery/kit/material.js";
import { rope, timber } from "../../../scenery/kit/workshop.js";

const BODY=new Path2D(hull.svg);
const GUNWALE=new Path2D(gunwale.svg);
const DOCUMENT=new Path2D("M-12-8 -2-9 11-7 10 7 3 7 -10 9Z");
const CLAMP=new Path2D(clamp.svg);

export function flowLines(ctx,bounds,intensity,time,colour) {
  const [x,y,w,h]=bounds;
  const speed=9+Math.abs(intensity)*29;
  const direction=Math.sign(intensity);
  ctx.save();
  ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
  for(let i=0;i<24;i++){
    const dx=((i*37+time*speed*direction)%w+w)%w;
    const dy=(i*19.3)%h;
    const span=4+((i*13)%15)*(0.4+Math.abs(intensity));
    stroke(ctx,[[x+dx,y+dy],[x+dx+span*.48,y+dy-1],[x+dx+span,y+dy]],colour,.82);
  }
  ctx.restore();
}

export function wake(ctx,x,y,amount,phase) {
  const tone="rgba(198,182,145,.47)";
  for(let i=0;i<3;i++){
    const r=7+(i+(phase%.62))*(4+amount*3);
    ctx.beginPath();
    ctx.ellipse(x,y+i,r,1.7+i*.8,0,.10,Math.PI*.89);
    ctx.strokeStyle=tone;
    ctx.lineWidth=.7;
    ctx.stroke();
  }
}

export function ferry(ctx,prop,texture,tilt=0) {
  ctx.save();
  ctx.translate(prop.x,prop.y);
  ctx.rotate(tilt);
  path(ctx,BODY,linear(ctx,[-10,-15],[4,18],[[0,"#98735b"],[.26,"#815747"],[.55,"#65483e"],[1,"#392f2d"]]),"#b69376");
  grain(ctx,BODY,texture);
  path(ctx,GUNWALE,"#ad8160","#c8a17f");
  stroke(ctx,[[-39,-3],[-25,4],[-7,8],[16,6],[34,1]],"#a17258",1.4);
  stroke(ctx,[[-26,8],[-5,13],[19,10],[32,5]],"#493731",2);
  for(const x of [-33,-17,2,23,35]) rivet(ctx,x,-3,1.3);
  ctx.restore();
}

export function bollard(ctx,p,texture) {
  // The iron is fastened to a driven pile even when the rope has been cast off.
  const foot=Math.max(p.y+16,408);
  timber(ctx,[p.x,p.y+2],[p.x+1.5,foot],7.2,texture);
  stroke(ctx,[[p.x-3,foot-4],[p.x+4,foot-5]],"#827e68",1.2);
  ctx.save();
  ctx.translate(p.x,p.y);
  path(ctx,CLAMP,"#6c5a4b","#c5a784");
  rivet(ctx,0,2,1.8);
  ctx.restore();
}

export function documentSlip(ctx,p,texture) {
  ctx.save();
  ctx.translate(p.x,p.y);
  path(ctx,DOCUMENT,"#c0b092","#dbc3a1");grain(ctx,DOCUMENT,texture);
  for(const i of [-4,0,3]){
    stroke(ctx,[[-8,i],[-5,i-.7],[-3,i+.6],[0,i-1],[5+i*.4,i+.2]],"#8f7764",.8);
  }
  ctx.restore();
}

export function mooring(ctx,post,boat,slack=3) {
  rope(ctx,[[post.x,post.y],[post.x+(boat.x-post.x)*.51,(post.y+boat.y)/2+slack],[boat.x,boat.y]],1.55);
}

export function cleatTail(ctx,state,prop,texture) {
  bollard(ctx,prop,texture);
  rope(ctx,[[prop.x-4,prop.y+2],[prop.x+2,prop.y+5],[prop.x+5,prop.y+1],[prop.x-4,prop.y-2]],1.8);
  if(state.heldId===prop.id||state.focusId===prop.id) oval(ctx,prop.x,prop.y,2.5,1.6,"#f3d7a9");
}
