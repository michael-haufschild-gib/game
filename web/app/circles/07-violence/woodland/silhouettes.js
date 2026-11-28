import { oval,rivet,stroke } from "../../../scenery/kit/material.js";
import { rope,timber } from "../../../scenery/kit/workshop.js";
import { cut,knot,sleeve } from "./material.js";
const CLAW="M-7-9-4-10 0-4 3-10 5-9 3-3 8-6 10-4 4 0 7 3 5 4 0 1 -6 4 -8 2 -3-1Z";
const LINEN="M-31-35Q-18-39-4-35L12-37 29-36 28-13 31 15 27 37 8 36 -8 39 -29 35 -27 8Z";
let receiver;
export function creek(ctx,r,p,texture){
  const s=r.woodland,a=s.angles[0]*1.8;
  const free=[193+245*Math.sin(a),147+245*Math.cos(a)];
  const target=s.hold?[s.hold===1?141:248,391]:free;
  const elbow=[187+129*Math.sin(a*.7),281-10*Math.abs(a)];
  stroke(ctx,[[193,147],[188,207],elbow,[target[0]-3,target[1]-28],target],"#514538",5);
  stroke(ctx,[[191,157],[186,208],elbow,[target[0]-3,target[1]-28],target],"#a28a69",1.3);
  stroke(ctx,[[target[0]-2,target[1]-6],[target[0]+8,target[1]-16],[target[0]+10,target[1]-23]],"#7c6950",2.5);
  for(const k of [1501,1502]){const n=p(k);timber(ctx,[n.x-3,n.y-6],[n.x+2,n.y+7],3.8,texture);}
  const n=p(1500);rope(ctx,[[277,409],[263,408],[n.x-14,n.y+7],[n.x-6,n.y+2]],1.9);knot(ctx,n);
  if(s.hold)rope(ctx,[target,[252,286],[284,255],[956,266]],1.65);
  rivet(ctx,193,150,3.5);
}
function witnesses(ctx,b,shadow,texture){
  ctx.save();ctx.translate(b,349);
  sleeve(ctx,[-1,-3],1,false,.63,texture);
  stroke(ctx,[[-18,-16],[-15,-18],[-11,-14]],"#866d58",1);
  ctx.restore();
  ctx.save();ctx.translate(b,317);receiver??=new Path2D(LINEN);ctx.clip(receiver);
  ctx.translate(shadow-b,24);ctx.globalAlpha*=.83;
  cut(ctx,CLAW,"#47483b","#69654f",texture);
  cut(ctx,"M1-3 10-10 21-13 27-12 31-14 35-12 27-7 13-4 5 0Z","#5c5747","#726a54",texture);
  for(const n of [0,3,6])stroke(ctx,[[13+n,-11],[13+n,-8],[15+n,-7]],"#bdac8e",.79);
  ctx.restore();
}
export function linen(ctx,r,p,texture){
  const s=r.woodland,b=s.band,x=233+12*(s.hold===1?-1:s.hold===2?1:0);
  timber(ctx,[88,268],[264,267],6,texture);
  rope(ctx,[[b-23,286],[b-22,269],[b+22,270],[b+23,286]],1.25);
  ctx.save();ctx.translate(b,317);
  cut(ctx,LINEN,"#a89a7e","#c2b08f",texture);
  ctx.restore();
  const f=p(1503);rope(ctx,[[b,354],[b,375],[f.x,f.y]],1.77);
  timber(ctx,[f.x-5,386],[f.x+6,384],3.7,texture);
  if(!s.hold){sleeve(ctx,[b-4,346],1,false,.63,texture);return;}
  ctx.save();ctx.fillStyle="rgba(230,193,123,.15)";ctx.beginPath();
  ctx.moveTo(s.light,374);ctx.lineTo(s.shadow-18,336);ctx.lineTo(s.shadow+23,354);ctx.closePath();ctx.fill();ctx.restore();
  rope(ctx,[[0,266],[105,269],[x-3,329]],1.4);
  ctx.save();ctx.translate(x,351);cut(ctx,CLAW,"#797e60","#acaa83",texture);
  cut(ctx,"M2-4 8-8 16-9 22-12 24-11 18-6 10-3 4 0Z","#908066","#afa284",texture);ctx.restore();
  witnesses(ctx,b,s.shadow,texture);
  if(s.sight){for(const u of [-3,0,3])oval(ctx,b+u,348,1.1,.6,"#d6c7a4");}
}
