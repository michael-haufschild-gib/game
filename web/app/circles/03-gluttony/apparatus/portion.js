import { portionTin, portionLeaf } from "./outlines.js";
import { grain, lampGlow, oval, path, placement, rivet, rubbedEdge, stroke } from "../../../scenery/kit/material.js";
import { theatreLamp } from "../../../scenery/fittings/footlight.js";
import { notch, rope, timber } from "../../../scenery/kit/workshop.js";
import { board, dish, paper, stud } from "./kitchen.js";

const TIN=new Path2D(portionTin.svg);
const LEAF=new Path2D(portionLeaf.svg);

function typeWeight(ctx,s,item,t,wide){
  placement(ctx,item,()=>{
    ctx.scale(wide?1.18:.91,1);
    path(ctx,TIN,"#5a5140",rubbedEdge(s,item));grain(ctx,TIN,t);
    stroke(ctx,[[-8,-8],[-7,6]],"#a18d65",1.2);
    if(wide)stroke(ctx,[[0,-8],[1,6]],"#96835d",1.2);
  });
}

function forme(ctx,s,packet,leaf,t){
  const y=336, fold=Math.cos(packet.angle);
  ctx.save();ctx.translate(487,y);ctx.scale(fold===0?.01:fold,1);
  ctx.fillStyle="#b9a27b";ctx.fillRect(0,-22,82,40);
  for(let i=0;i<7;i++)stroke(ctx,[[9+i*10,-19],[11+i*10,15]],"#a18d67",.85);
  ctx.restore();
  placement(ctx,leaf,()=>{path(ctx,LEAF,"rgba(199,181,140,.59)",rubbedEdge(s,leaf));grain(ctx,LEAF,t);});
  for(let i=0;i<2;i++) {
    const opacity=[s.shadowX,s.targetX][i]*(.18+.75*s.seatShadowX);
    stroke(ctx,[[495+i*31,y-5],[500+i*31,y-9],[507+i*31,y-6],[516+i*31,y-12]],`rgba(65,44,29,${opacity})`,2);
  }
  rivet(ctx,packet.x,packet.y,3.7);
}

export function portionEach(ctx,s,t) {
  const [packet,leaf,left,right,press,lamp,slip,roll,bind,bowl]=s.props;
  if(!bowl)return;
  board(ctx,271,734,416,t);timber(ctx,[348,277],[690,277],7,t);
  rope(ctx,[[left.x,289],[414,315]],2.4);rope(ctx,[[right.x,289],[577,315]],2.4);
  typeWeight(ctx,s,left,t,false);typeWeight(ctx,s,right,t,true);
  const y=299+32*s.gate,slant=s.feederDepth*25;
  timber(ctx,[404,y-slant],[585,y+slant],12,t);
  timber(ctx,[702,244],[702,384],7,t);notch(ctx,710,317);stud(ctx,press);
  forme(ctx,s,packet,leaf,t); stud(ctx,bind); dish(ctx,s,bowl,t,0);
  paper(ctx,s,slip,t,true);placement(ctx,lamp,()=>theatreLamp(ctx,s,lamp,t));
  oval(ctx,roll.x,roll.y+4,19,4,"#776347");
  lampGlow(ctx,roll.x,roll.y,22,roll.interactive?.34:.05);
  paper(ctx,s,roll,t,true);
}
