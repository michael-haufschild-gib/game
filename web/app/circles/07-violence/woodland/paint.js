import { engraving,stroke } from "../../../scenery/kit/material.js";
import { creek,linen } from "./silhouettes.js";
import { landing } from "./landing.js";
import { trees } from "./trees.js";
import { carrier,cut,sleeve } from "./material.js";
const sites=[42,43,45,48],grains=new WeakMap();
function brake(ctx,r,texture){
  const s=r.woodland;
  const bent=s.angles[0]*32;
  stroke(ctx,[[83,411],[75,343],[132,332],[174,348+bent*.4],[250,379+bent]],"#705d49",6);
  stroke(ctx,[[133,332],[168,343+bent*.3],[196,329+bent*.8]],"#998067",2.8);
  if(s.hold){sleeve(ctx,[178,341+bent*.45],1,true,.7,texture);}
  if(s.sight){
    carrier(ctx,213,351+bent*.5,-.08,texture);
    sleeve(ctx,[184,345+bent*.5],-1,false,.67,texture);
  }
  if(s.choice===2){
    ctx.save();ctx.translate(246,347+bent);
    cut(ctx,"M-27 4Q-15-13 6-13L23-10 29-5 15-3 6 1-8 2-17 7Z","#74795b","#a99f75",texture);ctx.restore();
  }
}
export function paintWoodland(ctx,r){
  if(!r.started||!r.woodland)return;
  const idx=sites.indexOf(r.scene);
  if(idx<0)return;
  if(!grains.has(ctx))grains.set(ctx,engraving(ctx));
  const texture=grains.get(ctx),p=k=>r.props.find(a=>a.kind===k);
  ctx.save();trees(ctx,r,idx,texture);
  if(r.scene===42)creek(ctx,r,p,texture);
  if(r.scene===43)linen(ctx,r,p,texture);
  if(r.scene===45)brake(ctx,r,texture);
  if(r.scene===48)landing(ctx,r,texture);
  ctx.restore();
}
