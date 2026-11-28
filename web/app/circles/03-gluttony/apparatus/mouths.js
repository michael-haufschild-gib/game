import { mouthsHead, mouthsJaw } from "./outlines.js";
import { grain, linear, oval, path, placement, rivet, rubbedEdge, stroke } from "../../../scenery/kit/material.js";
import { WASH_DRAIN_X } from "../../../game/input/discharge.js";
import { basinLine,paintSurface } from "../../../effects/water/vessel.js";
import { timber } from "../../../scenery/kit/workshop.js";
import { board, paper, pipe, stud, waterArc } from "./kitchen.js";
import { handle,handleWidth,rollScale } from "../mouths/catch.js";

const HEAD = new Path2D(mouthsHead.svg);
const JAW = new Path2D(mouthsJaw.svg);
const BOWL = new Path2D("M339 361Q394 352 442 358L639 357L659 367L652 390Q566 402 487 393L351 394Z");

function dogHead(ctx,s,item,idx,t) {
  const x=item.x,y=280;
  ctx.save(); ctx.translate(x,y); ctx.rotate(-.1+.08*idx);
  path(ctx,HEAD,linear(ctx,[-20,-25],[11,8],[[0,"#987b57"],[.48,"#786048"],[1,"#44352d"]]),"#b19670");
  grain(ctx,HEAD,t); oval(ctx,7,-13,4.8,3.3,"#3a2e26"); oval(ctx,8,-14,1.5,1.3,"#c8b492");
  ctx.restore();
  ctx.save(); ctx.translate(x-6,y+8); ctx.rotate(-item.angle);
  path(ctx,JAW,"#73503b","#b99770"); grain(ctx,JAW,t);
  for(let n=0;n<4;n++) stroke(ctx,[[1+n*4,3],[3+n*4,0]],"#bdac8b",1.65);
  ctx.restore();
  stroke(ctx,[[x+8,y+11],[item.x,item.y]],"#ac936a",1.7); rivet(ctx,item.x,item.y,4.2);
}

function skimmer(ctx,s,item) {
  placement(ctx,item,()=>{
    oval(ctx,0,0,18,6.8,"#745f42"); oval(ctx,0,-1,16,4.8,"#343a2d");
    for(let x=-10;x<12;x+=4)stroke(ctx,[[x-3,-3],[x+2,3]],"#ad9c70",.8);
    stroke(ctx,handle,rubbedEdge(s,item),handleWidth);
  });
}

function wasteDrain(ctx,s,grate) {
  const x=WASH_DRAIN_X;
  pipe(ctx,[[grate.x,413],[grate.x,430],[x,435],[x,445]],6);
  oval(ctx,x,445,3.5,1.8,"#423b31");
  if (!(s.effluent>0.001)) return;
  const width=0.7+s.effluent*10;
  const level=s.surfaceY ?? 465;
  stroke(ctx,[[x,446],[x+.7,452],[x,level]],"rgba(170,175,151,.68)",width);
}

export function threeMouths(ctx,s,t) {
  const [sk,top,split,low,oil,ring,grate]=s.props;
  if(!grate)return;
  wasteDrain(ctx,s,grate);
  board(ctx,282,697,422,t); timber(ctx,[307,280],[580,278],9,t);
  [top,split,low].forEach((p,i)=>dogHead(ctx,s,p,i,t));
  path(ctx,BOWL,"#453e31","#987753"); grain(ctx,BOWL,t);
  ctx.save();ctx.clip(BOWL);
  const fill=linear(ctx,[0,363],[0,404],[[0,"#8a9479"],[.4,"#617262"],[1,"#40483b"]]);
  if(s.water>0)paintSurface(ctx,basinLine(334,664,385-s.water*23,s.basins?.[0]),385,fill,"#a4ac92");
  ctx.restore();
  pipe(ctx,[[655,367],[676,379],[679,407],[357,411],[353,395]],5);
  pipe(ctx,[[split.x,316],[456,334],[531,339]],4);
  waterArc(ctx,[348,292],[369,378],s.shadowX);
  waterArc(ctx,[539,313],[529,379],s.targetX);
  for(let i=0;i<7;i++)stroke(ctx,[[grate.x-16+i*5,406],[grate.x-16+i*5,416]],"#a39675",1.6);
  stud(ctx,ring); skimmer(ctx,s,sk);
  ctx.save();ctx.translate(oil.x,oil.y);ctx.scale(1,rollScale(oil));
  paper(ctx,s,{...oil,x:0,y:0},t,oil.state===2);ctx.restore();
}
