import { ochreGlass } from "../../../effects/water/sight-glass.js";
import { propPicture } from "../../../scenery/plates/prop-picture.js";
import { stroke } from "../../../scenery/kit/material.js";
import { timber } from "../../../scenery/kit/workshop.js";
import { mortise,shoe } from "./iron.js";

const paper=new WeakMap();
function surface(ctx,slot,w,h){
  if(!paper.has(ctx))paper.set(ctx,new Map());
  const shelves=paper.get(ctx);
  if(!shelves.has(slot))shelves.set(slot,document.createElement("canvas").getContext("2d"));
  const c=shelves.get(slot),m=ctx.getTransform(),scale=Math.max(1,Math.min(3,Math.hypot(m.a,m.b)));
  const width=Math.ceil(w*scale),height=Math.ceil(h*scale);
  if(c.canvas.width!==width)c.canvas.width=width;
  if(c.canvas.height!==height)c.canvas.height=height;
  c.setTransform(width/w,0,0,height/h,0,0);
  return c;
}
function cabinet(c,name,w,h){
  const stock=propPicture(name);
  c.fillStyle="#48382d";c.fillRect(0,0,w,h);
  if(stock){c.drawImage(stock,0,0,w,h);return;}
  c.strokeStyle="#ac8e69";c.lineWidth=1;c.strokeRect(.5,.5,w-1,h-1);
  for(let x=6;x<w;x+=8)stroke(c,[[x,2],[x+1,h-3]],"#322922",.7);
}
function fittings(c,s,guide,texture){
  if(!guide)return;
  timber(c,[guide.x-7,337],[guide.x-7,407],3,texture);mortise(c,guide);
  for(const float of s.props.slice(0,2))shoe(c,s,float,texture);
}
export function reservoir(ctx,box,state,slot,texture,guide){
  const [x,y,w,h]=box,field=state.basins?.[slot];
  const level=state.scene===46?state.sillWater.levels[slot]:state.props[14].y;
  const c=surface(ctx,slot,w,h);
  cabinet(c,w/h<.6?"sill-narrow":"sill-wide",w,h);
  c.save();c.translate(-x,-y);fittings(c,state,guide,texture);c.restore();
  ctx.drawImage(c.canvas,x,y,w,h);
  ctx.save();ctx.beginPath();ctx.rect(x+1.3,y+1.8,w-2.8,h-3.9);ctx.clip();
  ochreGlass(ctx,c.canvas,box,level,field,state);ctx.restore();
  stroke(ctx,[[x+1.2,y+2],[x+1.4,y+h-1.3],[x+w-1,y+h-1.4]],"rgba(185,149,104,.65)",.9);
}
