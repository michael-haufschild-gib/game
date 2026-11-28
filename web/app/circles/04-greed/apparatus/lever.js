import { leverCupboard, leverTriangle } from "./outlines.js";
import { grain, oval, path, placement, rivet, rubbedEdge, stroke } from "../../../scenery/kit/material.js";
import { timber } from "../../../scenery/kit/workshop.js";
import { fittedPrint } from "../../../scenery/kit/salvaged.js";
import { alloy, graduations, ingot, receipt, shoe, tiltingBeam } from "./foundry.js";

const cupboard=new Path2D(leverCupboard.svg);
const triangle=new Path2D(leverTriangle.svg);
export function longArm(ctx,s,texture) {
  const [prop,pivot,counter,cabinet,slip,beam]=s.props;
  timber(ctx,[492,409],[625,409],8,texture);
  graduations(ctx,502,405,15,8,0);
  placement(ctx,pivot,()=>{
    alloy(ctx,triangle,texture,rubbedEdge(s,pivot));rivet(ctx,0,-6);
  });
  tiltingBeam(ctx,beam,288,690,8,texture);
  placement(ctx,cabinet,()=>{
    timber(ctx,[19,25.5],[37,25],4.6,texture);
    path(ctx,cupboard,"#55483b","#b09773");grain(ctx,cupboard,texture);
    if(!fittedPrint(ctx,"ticket-cabinet",cupboard,[-30,-46,61,79]))for (let i=0;i<3;i++) {
      const y=-36+i*19;
      ctx.strokeStyle="#9a8060";ctx.lineWidth=1;ctx.strokeRect(-24,y,43,17);
      oval(ctx,-3,y+8,4.4,1.1,"#b8a27d");
    }
    for(const dx of [-24,24]) stroke(ctx,[[dx,26],[dx,35]],"#4a3830",4);
  });
  shoe(ctx,s,prop,texture);ingot(ctx,s,counter,texture);
  receipt(ctx,s,slip,texture,slip.interactive || slip.state===2);
}
