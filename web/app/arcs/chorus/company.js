import { drawPuppet } from "../../cast/company/puppet.js";
import { oval, stroke } from "../../cast/company/drawing.js";
import { worker } from "../../cast/ensemble/cast.js";
import { wrist } from "../../cast/ensemble/movement.js";
import { travellingFromChoir } from "../../circles/02-lust/windwalk/company.js";

function lantern(ctx,x,y,lit){
  stroke(ctx,[[x-6,y+5],[x-5,y-7],[x,y-11],[x+5,y-7],[x+6,y+5],[x-6,y+5]],"#9e9478",1.7);
  if(!lit)return;
  const glow=ctx.createRadialGradient(x,y,1,x,y,17);
  glow.addColorStop(0,"rgba(247,192,124,.48)");glow.addColorStop(1,"rgba(247,192,124,0)");
  ctx.fillStyle=glow;ctx.fillRect(x-17,y-17,34,34);
  oval(ctx,x,y-1,1.8,3.4,"#e7c58c");
}
function business(pp,s,role,choice,t){
  if(s.scene===36&&choice===2&&role==="tenor")pp.hand=[10,-54+2*Math.sin(t*.48)];
  if(s.scene===54&&choice===1&&role==="lover")pp.hand=[14,-34-8*Math.max(0,Math.sin(t*2.4))];
  if(s.scene===63&&(s.drama.chorus.score&(1<<19)))pp.hand=role==="tenor"?[-1,-30]:[8,-39];
}
function listener(ctx,s,role,x,facing,heard){
  const i=role==="tenor"?0:1;
  if(travellingFromChoir(s,i))return;
  const c=s.drama.chorus;
  const pp=worker(s,role,x,role==="tenor"?1.11:1.02,facing);
  const t=s.reducedMotion?1:s.time??0;
  const choice=(c.score>>13)&3;
  pp.hand[1]-=Math.min(heard,1)*8;pp.head-=Math.min(heard,1)*.25;
  if(role==="tenor"&&s.scene===7){
    const at=wrist(pp,true);lantern(ctx,at.x,at.y+10,false);
  }
  business(pp,s,role,choice,t);
  drawPuppet(ctx,role,pp);
  if(choice===2&&role==="tenor"&&s.scene>=36){
    const at=wrist(pp);
    stroke(ctx,[[at.x-2,at.y+1],[at.x+2,at.y-2],[at.x+3,at.y+2]],"#c6aa74",1);
  }
}
function street(ctx,s,blue,house,c){
  const x=(blue.x+house.x)/2;
  const pp=worker(s,"child",x,.74,-1);
  const performed=Boolean(c.score&(1<<19));
  const solo=((c.score>>13)&3)===2;
  pp.hand=[12,performed?-31:-43];pp.head=performed?.3:-.08;pp.far=[5,-27];
  drawPuppet(ctx,"girl",pp);
  const at=wrist(pp);
  if(solo)lantern(ctx,at.x,at.y+10,performed);
  else{
    stroke(ctx,[[at.x,at.y],[at.x+13*pp.facing,at.y-12]],"#ad8965",2.4);
    const rake=c.rakes[1];
    for(let i=0;i<3;i++){
      const left=blue.x-6+i*55,top=blue.y-64-i%2*7;
      const struck=rake.strokes[i];
      const opening=struck?12*Math.exp(-2*Math.max(0,rake.clock-struck[0])):0;
      stroke(ctx,[[left,top+16],[left,top],[left+18,top],[left+18,top+16]],"#61564b",2.2);
      stroke(ctx,[[left+3,top+2],[left+3-opening,top+13]],"#aa947c",3);
    }
  }
}
export function members(ctx,s,blue,house,c){
  const heard=c.rakes[0].pressure+c.rakes[1].pressure;
  listener(ctx,s,"tenor",blue.x-7,1,heard);
  listener(ctx,s,"lover",house.x+11,-1,heard);
  if(s.scene===63)street(ctx,s,blue,house,c);
}
