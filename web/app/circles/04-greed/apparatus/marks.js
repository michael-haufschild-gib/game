import { lampGlow, oval, placement, rivet, rubbedEdge, stroke } from "../../../scenery/kit/material.js";
import { rope, timber } from "../../../scenery/kit/workshop.js";
import { wick } from "../../../engine/wicks.js";
import { ingot, receipt, wheels } from "./foundry.js";

function nicks(ctx,p,light){
  const cast=Math.min(7,Math.abs(p.x-light.x)*.029);
  const side=Math.sign(p.x-light.x);
  for (let i=0;i<3;i++) {
    const x=p.x-11+i*7, y=p.y+7;
    stroke(ctx,[[x+2,y-6],[x-1,y+1],[x+side*cast,y]],"#292725",2.2);
    stroke(ctx,[[x+2,y-6],[x-1,y+1]],"#b9af98",.85);
  }
}
function oilLamp(ctx,p){
  placement(ctx,p,()=>{
    wick(ctx,0,-12);
    lampGlow(ctx,0,-12,27,.36);oval(ctx,0,0,11,4,"#8f734b");
    stroke(ctx,[[0,-1],[0,-9]],"#aa8959",3.4);
    oval(ctx,0,-12,2.4,6,"#fbd396");oval(ctx,0,-14,1.4,2.9,"#fff1b0");
  });
}
export function herOwnMark(ctx,s,texture){
  const [sling,shackle,lamp,falsePig,real,trolley,slip]=s.props;
  timber(ctx,[344,287],[612,285],8,texture);
  timber(ctx,[341,414],[344,289],7,texture);
  timber(ctx,[614,287],[619,415],7,texture);
  timber(ctx,[308,412],[659,412],5,texture);
  wheels(ctx,s,trolley,texture);
  ingot(ctx,s,falsePig,texture);ingot(ctx,s,real,texture);
  const attached=[null,falsePig,real][Math.round(s.targetX)];
  if(attached){
    rope(ctx,[[504,289],[504,309],[attached.x-15,attached.y-11]],2);
    rope(ctx,[[504,310],[attached.x+15,attached.y-11]],2.1);
  }
  for(let n=0;n<3;n++){
    const d=attached?.id===falsePig.id ? -6:0;
    stroke(ctx,[[falsePig.x-13+6*n+d,falsePig.y-12],[falsePig.x-7+6*n+d,falsePig.y+9]],"#453a2b",2.2);
  }
  nicks(ctx,real,lamp);
  stroke(ctx,[[sling.x-8,sling.y-6],[sling.x-5,sling.y+6],[sling.x+7,sling.y+5],[sling.x+8,sling.y-6]],rubbedEdge(s,sling),2.3);
  oval(ctx,shackle.x,shackle.y,4.5,6.4,"#aeac98");oval(ctx,shackle.x,shackle.y,2.8,4.3,"#34332c");
  rivet(ctx,504,311,2.5);oilLamp(ctx,lamp);
  receipt(ctx,s,slip,texture,slip.interactive || slip.state===2);
}
