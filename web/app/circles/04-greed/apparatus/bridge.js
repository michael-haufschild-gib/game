import { footings } from "./bridge-footings.js";
import { grain, path, rivet, stroke } from "../../../scenery/kit/material.js";
import { ironWheel, rope, timber } from "../../../scenery/kit/workshop.js";
import { graduations, ingot, receipt, shoe, wheels } from "./foundry.js";

const chart=new Path2D("M684 299L741 297L745 378L685 381Z");
function chartWall(ctx,s,texture,haul){
  path(ctx,chart,"#a2987c","#cbba94");grain(ctx,chart,texture);
  for(let r=0;r<5;r++) for(let col=0;col<=r+1;col++){
    const x=710-r*4+col*7,y=310+r*7;
    stroke(ctx,[[x,y],[x+3,y],[x+3,y+2]],"#75684f",1.1);
  }
  const y=316+(haul.y-300)*.63;
  stroke(ctx,[[688,y-2],[703,y],[717,y-3],[738,y]],"#403a31",2.3);
  if(s.seatShadowX>.5)stroke(ctx,[[686,351],[714,350],[739,352]],"#d4b985",1);
}
export function price(ctx,s,texture){
  const [lead,cart,chock,brass,haul,slip,proof]=s.props;
  footings(ctx,s,texture);
  chartWall(ctx,s,texture,haul);
  timber(ctx,[605,420],[605,266],9,texture);
  timber(ctx,[605,265],[674,262],8,texture);
  ironWheel(ctx,621,270,s.gate*3.8); ironWheel(ctx,663,269,-s.gate*3.8);
  rope(ctx,[[haul.x,haul.y],[621,267],[662,264],[664,plummet(s)-12]],2.2);
  ingot(ctx,s,{...lead,x:664,y:plummet(s)},texture);
  ingot(ctx,s,lead,texture);ingot(ctx,s,brass,texture,true);
  wheels(ctx,s,cart,texture);shoe(ctx,s,chock,texture);
  stroke(ctx,[[haul.x-5,haul.y],[haul.x+5,haul.y+2]],"#d3b184",4);
  graduations(ctx,611,302,10,0,9);
  rivet(ctx,686,301,2.2);
  receipt(ctx,s,slip,texture);
  receipt(ctx,s,proof,texture,proof.interactive || proof.state===2);
}
function plummet(s) {
  return 286+s.gate*81;
}
