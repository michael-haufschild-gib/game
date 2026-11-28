import { path,placement,rivet,rubbedEdge,stroke } from "../../../scenery/kit/material.js";
import { timber } from "../../../scenery/kit/workshop.js";
import { board } from "../../03-gluttony/apparatus/kitchen.js";
import { alloy,graduations,tiltingBeam } from "./foundry.js";
import { nest } from "../weighing/bowls.js";
import { panBack,panFront,patronsBox } from "../weighing/hardware.js";
import { bench } from "../weighing/geometry.js";

const foundation=new Path2D("M-17 27L-9 16L-3-17L0-26L4-17L10 16L18 27Z");
const slug=new Path2D("M-6-6L4-7L6 6L-5 7Z");
const pointer=new Path2D("M-2 0L0-32L2 0Z");

function foundationAt(ctx,texture){
  ctx.save();ctx.translate(473,301);
  alloy(ctx,foundation,texture,"#a39172",true);ctx.restore();
  timber(ctx,[473,326],[472,396],8,texture);
  timber(ctx,[461,400],[484,400],9,texture);
}
function standard(c,beam,tare){
  stroke(c,[[468,241],[470,236],[476,236],[478,241]],"#a99473",1.6);
  stroke(c,[[473,234],[473,241]],"#dbbb88",1.3);
  c.save();c.translate(beam.x,beam.y);c.rotate(beam.angle);
  path(c,pointer,"#bb8e59","#4e3b2a");c.restore();
  graduations(c,431,281,15,6,0);
  stroke(c,[[bench.scratch,291],[bench.scratch,294]],"#dbbb88",1.5);
  stroke(c,[[tare.x-1,291],[tare.x,293],[tare.x+1,291]],"#be985d",1);
}
export function weighing(ctx,s,texture){
  const [left,right,tare,box,bowls,slip,beam]=s.props;
  for(const [left,right] of Object.values(bench.boards))board(ctx,left,right,bench.boardY,texture);
  foundationAt(ctx,texture);standard(ctx,beam,tare);
  tiltingBeam(ctx,beam,...bench.tips,6,texture);
  panBack(ctx,left);panBack(ctx,right);
  placement(ctx,tare,()=>{
    alloy(ctx,slug,texture,rubbedEdge(s,tare),true);rivet(ctx,0,-3,2);
  });
  patronsBox(ctx,box,slip);nest(ctx,bowls);
  panFront(ctx,left);panFront(ctx,right);
}
