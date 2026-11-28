import { castingGlass } from "./outlines.js";
import { basinLine,paintSurface } from "../../../effects/water/vessel.js";
import { grain, linear, path, placement, rivet, stroke } from "../../../scenery/kit/material.js";
import { ironWheel, rope, timber } from "../../../scenery/kit/workshop.js";
import { graduations, ingot, receipt, tiltingBeam } from "./foundry.js";

const glass=new Path2D(castingGlass.svg);
function vessel(ctx,p,texture,foreground,field) {
  ctx.save();ctx.translate(p.x,374);
  if(!foreground){
    path(ctx,glass,linear(ctx,[-38,-29],[40,33],[[0,"#39453c"],[.4,"#33372e"],[1,"#525749"]]),"#ada789");
    ctx.save();ctx.clip(glass);
    paintSurface(ctx,basinLine(-38,40,p.y-374,field),40,"#66736a","#a0aa92");
    ctx.restore();
    grain(ctx,glass,texture);
  } else {
    stroke(ctx,[[-39,-42],[-36,26],[-31,32]],"#c2bba2",1.6);
    stroke(ctx,[[39,-40],[36,29],[30,33]],"#706c5d",2.2);
    stroke(ctx,[[-33,-9],[-31,20]],"rgba(226,220,188,.36)",2);
    graduations(ctx,-35,-22,8,0,6);
  }
  ctx.restore();
}
export function casting(ctx,s,texture) {
  const [brass,iron,rack,slip,first,second,beam]=s.props;
  timber(ctx,[394,416],[621,416],9,texture);
  tiltingBeam(ctx,beam,387,624,7,texture);
  vessel(ctx,first,texture,false,s.basins?.[0]);vessel(ctx,second,texture,false,s.basins?.[1]);
  rope(ctx,[[390,332],[brass.x-17,brass.y-10]],1.5);
  rope(ctx,[[624,332],[iron.x+15,iron.y-10]],1.5);
  ingot(ctx,s,brass,texture,true);ingot(ctx,s,iron,texture);
  vessel(ctx,first,texture,true);vessel(ctx,second,texture,true);
  if (s.feederDepth>.5) {
    stroke(ctx,[[brass.x-12,brass.y-8],[brass.x+9,brass.y-19],[brass.x+20,brass.y-15]],"#c2a574",2.5);
    receipt(ctx,s,slip,texture);
  }
  timber(ctx,[494,382],[572,382],4,texture);
  placement(ctx,rack,()=>{ironWheel(ctx,0,0,s.targetX*4);rivet(ctx,0,0,2.7);});
}
