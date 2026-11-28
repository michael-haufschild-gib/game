import { grain,linear,path,stroke } from "../../../scenery/kit/material.js";
import { bole,plaster,wireArm } from "./arms.js";
import { magnification } from "./registration.js";

// Two widths of gauze cover both working mortises. A cast wheeled too far
// from the loading mark can send its image beyond the sewn outer hem.
const left=422,top=246,width=263,height=140;
const cloth=new Path2D("M423 250Q478 254 527 249L575 251Q626 254 682 248L680 382Q630 378 579 384L525 381Q467 385 425 379Z");
const caches=new WeakMap();
function scrim(c,texture){
  c.save();c.globalAlpha*=.86;
  path(c,cloth,linear(c,[431,255],[673,380],[[0,"#b3a18b"],[.43,"#a1947d"],[.77,"#c1ad91"],[1,"#b6a389"]]),"#d1bda0");
  grain(c,cloth,texture);c.clip(cloth);
  for(const [x,bend] of [[471,-5],[563,4],[576,-2],[646,6]]){
    stroke(c,[[x,250],[x+bend,291],[x+bend*.7,332],[x-2,382]],"rgba(105,86,68,.32)",1.25);
  }
  for(let y=252;y<383;y+=7)stroke(c,[[576,y],[578,y+3]],"rgba(212,192,158,.76)",.8);
  c.restore();
}
function maskSurface(c){
  const scale=Math.min(3,Math.max(1,Math.hypot(c.getTransform().a,c.getTransform().b)));
  const w=Math.ceil(width*scale),h=Math.ceil(height*scale);
  let cache=caches.get(c);
  if(!cache || cache.canvas.width!==w || cache.canvas.height!==h){
    const canvas=document.createElement("canvas");canvas.width=w;canvas.height=h;
    cache={canvas,c:canvas.getContext("2d"),stock:undefined,last:[]};caches.set(c,cache);
  }
  return cache;
}
function negative(c,tree,light,hands,stock){
  const cache=maskSurface(c),xs=cache.canvas.width/width,ys=cache.canvas.height/height;
  const pose=[tree.x,tree.y,light.x,light.y,...hands.flatMap(p=>[p.x,p.y])];
  if(cache.stock===stock && cache.last.length===pose.length && pose.every((v,i)=>cache.last[i]===v))return cache.canvas;
  cache.last=pose;cache.stock=stock;
  const ink=cache.c;ink.resetTransform();ink.clearRect(0,0,cache.canvas.width,cache.canvas.height);
  ink.setTransform(xs,0,0,ys,-left*xs,-top*ys);
  ink.translate(light.x,light.y);ink.scale(magnification,magnification);ink.translate(-light.x,-light.y);
  bole(ink,tree,null,true);
  for(const p of hands)wireArm(ink,tree,p,true);
  for(const p of hands)plaster(ink,p,stock,true);
  return cache.canvas;
}
export function hangingShadows(c,tree,light,hands,stock,texture){
  scrim(c,texture);
  const negativeSheet=negative(c,tree,light,hands,stock);
  c.save();c.clip(cloth);c.globalAlpha*=.74;c.drawImage(negativeSheet,left,top,width,height);c.restore();
}
