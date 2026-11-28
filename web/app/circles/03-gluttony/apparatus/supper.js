import { behindFeast,feastTear } from "./lower-hatch.js";
import { feastEdges,gutterRim } from "../../../effects/airborne/rig.js";
import { supperCatch } from "./outlines.js";
import { grain, path, placement, rivet, rubbedEdge, stroke } from "../../../scenery/kit/material.js";
import { rope, timber } from "../../../scenery/kit/workshop.js";
import { board, dish, paper, waterArc } from "./kitchen.js";
import { gutterFacing } from "../../../scenery/kit/rain-stock.js";
import { paintFeast } from "./feast-ink.js";

const CATCH = new Path2D(supperCatch.svg);
const stitched=gutterRim.map(([x,y],i)=>[x,y,[9,10,14,12,9][i]]);
stitched.push([70,1,8]);

export function rainSupper(ctx,state,texture) {
  const [seam,cloth,bowl,chit]=state.props;
  if (!chit) return;
  behindFeast(ctx,state,texture);
  timber(ctx,[345,236],[609,234],9,texture);
  rope(ctx,[[377,237],[373,249]],2);
  rope(ctx,[[seam.x+53,235],[seam.x+53,248]],2);
  paintFeast(ctx,state,texture);
  feastTear(ctx,state);
  for(const rim of feastEdges(seam,state.feastLinen))stroke(ctx,rim,"#a19278",1.05);
  rivet(ctx,seam.x,seam.y,4.8);
  board(ctx,312,707,419,texture);
  placement(ctx,cloth,() => {
    path(ctx,CATCH,"#887a64",rubbedEdge(state,cloth));
    if(!gutterFacing(ctx,stitched,CATCH,false))grain(ctx,CATCH,texture);
    stroke(ctx,gutterRim,"#b5a88c",.65);
  });
  rope(ctx,[[cloth.x-48,303],[cloth.x-54,239]],1.8);
  rope(ctx,[[cloth.x+50,309],[cloth.x+55,236]],1.6);
  if(state.reducedMotion){
    waterArc(ctx,[455,212],[455,241],1);
    waterArc(ctx,[455,264],[455,303],state.gate);
    waterArc(ctx,[state.feederDepth,310],[state.shadowX,398],state.flow);
  }
  dish(ctx,state,bowl,texture,state.water); paper(ctx,state,chit,texture,true);
}
