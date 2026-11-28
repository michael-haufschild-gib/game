import { tableTrencher } from "./outlines.js";
import { grain, lampGlow, oval, path, placement, rivet, stroke } from "../../../scenery/kit/material.js";
import { theatreLamp } from "../../../scenery/fittings/footlight.js";
import { timber } from "../../../scenery/kit/workshop.js";
import { dish, paper, waterArc } from "./kitchen.js";

const TRENCHER=new Path2D(tableTrencher.svg);
const MISSING=[348,495,642];
const tableY=(x,a)=>337+(x-495)*Math.tan(a);

function board(ctx,s,item,lamp,t) {
  const shadow=lamp.x+(item.x-lamp.x)*1.14;
  oval(ctx,shadow,tableY(shadow,s.gate)-3,20,3.2,"rgba(45,35,25,.56)");
  placement(ctx,item,()=>{
    ctx.rotate(item.angle);path(ctx,TRENCHER,"#9e835b","#c0a97d");grain(ctx,TRENCHER,t);
    oval(ctx,0,1,4.5,3.2,"#352f25");oval(ctx,0,.2,3.2,1.8,"#49442e");
    stroke(ctx,[[-16,-3],[-11,-5],[-4,-4]],"#be9e72",1);
  });
}

function tableTop(ctx,s,t,handle) {
  timber(ctx,[307,423],[404,349],9,t);
  timber(ctx,[632,423],[565,351],8,t);
  timber(ctx,[269,tableY(269,s.gate)],[712,tableY(712,s.gate)],13,t);
  rivet(ctx,495,337,4.2);rivet(ctx,handle.x,handle.y,4.5);
  for(let i=0;i<9;i++){
    const x=299+i*49,y=tableY(x,s.gate);
    if(MISSING.includes(x))oval(ctx,x,y-2,5,2.4,"#352a21");
    else {
      stroke(ctx,[[x-8,y-4],[x-2,y-2],[x+7,y-5]],"#ccac77",1.4);
      stroke(ctx,[[x-4,y+1],[x+3,y-2]],"#765941",1);
    }
  }
}

export function charityTable(ctx,s,t){
  const [a,b,c,d,e,f,lamp,handle,stamp,...outlets]=s.props;
  if(outlets.length!==3)return;
  tableTop(ctx,s,t,handle);
  [a,b,c].forEach(p=>board(ctx,s,p,lamp,t));
  for(let i=0;i<3;i++){
    const start=[MISSING[i],tableY(MISSING[i],s.gate)+5];
    waterArc(ctx,start,[outlets[i].x,400],outlets[i].state===2?.83:0);
  }
  [d,e,f].forEach((p,i)=>dish(ctx,s,p,t,[s.shadowX,s.targetX,s.feederDepth][i]));
  placement(ctx,lamp,()=>theatreLamp(ctx,s,lamp,t));
  lampGlow(ctx,stamp.x,stamp.y,23,stamp.interactive?.38:.04);
  paper(ctx,s,stamp,t,true);
}
