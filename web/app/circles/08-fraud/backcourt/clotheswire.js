import { oval,stroke } from "../../../cast/company/drawing.js";
import { pull } from "./impression.js";

export class DryingWire {
  constructor(w) {
    this.w=w;this.sections=new Map();
    this.lo=w.court_clip(3);this.hi=w.court_clip(4);
  }
  section(scene) {
    if(this.sections.has(scene))return this.sections.get(scene);
    const origin=scene*960,start=Math.max(origin,this.lo),end=Math.min(origin+960,this.hi);
    const points=[];
    if(start<end){
      for(let x=start;x<end;x+=80)points.push([x-origin,this.w.court_wire_y(x)]);
      points.push([end-origin,this.w.court_wire_y(end)]);
    }
    this.sections.set(scene,points);
    return points;
  }
  picture(scene) {
    const x=this.w.court_clip(0);
    return {points:this.section(scene),x:x-scene*960,y:this.w.court_wire_y(x),
      distance:x-this.lo,speed:this.w.court_clip(1),arrived:x>=this.hi-.003,
      delivered:Boolean(this.w.court_clip(2))};
  }
}

function carriage(ctx,s,c) {
  for(const dx of [-5.4,5.4]){
    oval(ctx,dx,-2.3,2.8,2.8,"#382d24");oval(ctx,dx,-2.3,1.9,1.9,"#937e58");
    const a=c.distance/2.8;
    stroke(ctx,[[dx,-2.3],[dx+Math.cos(a)*1.6,-2.3+Math.sin(a)*1.6]],"#483e32",.8);
  }
  stroke(ctx,[[-5.4,-2.3],[-4.1,3.2],[4,3.2],[5.4,-2.3]],"#6a5743",1.9);
  ctx.rotate(Math.min(.28,c.speed/560));
  stroke(ctx,[[0,3],[1,12],[0,17]],"#b49d75",1.4);
  if(s.destination && !s.compared){
    pull(ctx,s,{x:-13,y:17,w:27,h:13},s.destination===1);
    stroke(ctx,[[-2.6,15],[-2.5,19],[1,19],[2.9,14]],"#766643",1.6);
  }
}

export function paintWire(ctx,r) {
  const s=r.backcourt,c=s?.clip;
  if(!c?.points.length)return;
  stroke(ctx,c.points,"rgba(62,45,35,.8)",1.5);
  stroke(ctx,c.points.map(([x,y])=>[x,y-.7]),"rgba(183,157,117,.66)",.68);
  if(c.x<0 || c.x>=960)return;
  ctx.save();ctx.translate(c.x,c.y);
  carriage(ctx,s,c);
  ctx.restore();
}
