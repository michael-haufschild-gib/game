import { oval,rivet,stroke } from "../../../scenery/kit/material.js";
import { timber } from "../../../scenery/kit/workshop.js";
import { slate } from "../apparatus/archive.js";
import { leatherLip } from "./acting.js";

const LEATHER=new Path2D(leatherLip.svg);

export function relay(ctx,s,texture){
  const slide=s.props[2],rest=s.props[10]?.kind===543?s.props[10]:{x:393,y:346};
  timber(ctx,[381,246],[559,246],5,texture);
  stroke(ctx,[[slide.x,252],[384,252],[384,329],[378,331]],"#352d27",6.8);
  stroke(ctx,[[slide.x,251],[383,251],[383,328],[377,329]],"#96815c",1.8);
  stroke(ctx,[[378,251],[386,246]],"#d6bc86",2);
  slate(ctx,[slide.x-8,slide.y-9,16,14],texture);
  stroke(ctx,[[slide.x-6,256],[slide.x+4,248]],"#cdbb8f",2.4);
  for(const x of [508,515])stroke(ctx,[[x,242],[x-1,248]],"#e0c7a0",1.4);
  for(const p of [[384,329],[rest.x,rest.y]] )rivet(ctx,...p,3.1);
  stroke(ctx,[[382,328],[393,330],[393,346]],"#9b7750",3);
  ctx.fillStyle="#6f4b38";ctx.fill(LEATHER);ctx.strokeStyle="#bd9471";ctx.lineWidth=1.2;ctx.stroke(LEATHER);
  oval(ctx,374.5,330,1.5,5.8,"#34241d");
}
export function returnCock(ctx,s){
  const p=s.props[1],rate=s.waterfolio?.draining??0;
  stroke(ctx,[[392,387],[364,387],[346,399],[346,403]],"#775741",6);
  stroke(ctx,[[338,335],[338,390]],"#997b5b",2);
  for(const y of [360.2,364.9])stroke(ctx,[[331,y],[344,y]],"#cfb084",1.2);
  if(rate>.008){
    ctx.beginPath();ctx.moveTo(346,403);ctx.quadraticCurveTo(347,408,347,414);
    ctx.strokeStyle=`rgba(181,198,175,${Math.min(.9,rate*5)})`;ctx.lineWidth=1+rate*3.5;ctx.stroke();
  }
  stroke(ctx,[[339,415],[345,417],[353,415]],"#53473a",2.8);
  stroke(ctx,[[338,389],[p.x,p.y]],"#997f5c",3.5);rivet(ctx,p.x,p.y,5);
}
