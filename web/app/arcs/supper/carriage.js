import { can,oval,rivet,spoon,stroke } from "./materials.js";
import { workers } from "./people.js";
import { emergency } from "./after-flood.js";

function wheel(ctx,x,y,r,t){
  ctx.save();ctx.translate(x,y);ctx.rotate(t*13);
  for(let i=0;i<6;i++){
    ctx.rotate(Math.PI/3);stroke(ctx,[[0,0],[r,0]],"#8e7357",1.55);
  }
  ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.lineWidth=2.7;ctx.strokeStyle="#5c5142";ctx.stroke();
  rivet(ctx,0,0,2.1);ctx.restore();
}
function stock(ctx,r){
  const s=r.supper,[a,b]=s.people;
  const pos=q=>[a.handX+(b.handX-a.handX)*q,a.handY+(b.handY-a.handY)*q];
  for(const [i,q] of [.25,.74].entries()){
    const [x,y]=pos(q);const hang=s.rig===2?14:5;
    stroke(ctx,[[x-6,y],[x-10,y+hang+4],[x+9,y+hang+4],[x+5,y]],"#947c59",1.2);
    can(ctx,x,y+hang+14,i?s.jar:s.copper,{jar:Boolean(i),cover:!i&&s.lid&&s.rig===1,
      tilt:Math.atan2(b.handY-a.handY,b.handX-a.handX),field:r.basins?.[4+i]});
  }
}
function poles(ctx,r){
  const s=r.supper,[a,b]=s.people;
  const x=(a.x+b.x)*.5,y=(a.handY+b.handY)*.5;
  if(s.rig===1){
    const base=(a.feet+b.feet)*.5;
    wheel(ctx,x-9,base-10,10,s.travel+s.rescue);
    stroke(ctx,[[a.handX,a.handY],[x-12,base-17],[x+10,base-17],[b.handX,b.handY]],"#695642",4);
  }
  stroke(ctx,[[a.handX-4,a.handY],[b.handX+4,b.handY]],"#80664a",3.5);
  stroke(ctx,[[a.handX-4,a.handY-1],[b.handX+4,b.handY-1]],"#d2ac76",1.1);
  if(s.rig===2){
    const at=a.handX+(b.handX-a.handX)*s.eye, level=a.handY+(b.handY-a.handY)*s.eye;
    oval(ctx,at,level,2.1,3.2,"#b69d74");
    if(r.scene===21 && s.travel<.008){
      stroke(ctx,[[106+103*s.eye,306],[at+3,level-12],[at,level-3]],"#86745b",1.1);
    }
  }
  return {x,y};
}
function rigging(ctx,r,p){
  const s=r.supper,beam=p[0],axle=p[1],sling=p[2],eye=p[3];
  stroke(ctx,[[axle.x-5,397],[axle.x,axle.y],[axle.x+6,388]],"#82725a",3);
  stroke(ctx,[[sling.x-8,307],[sling.x-6,sling.y+3],[sling.x+4,sling.y+4],[sling.x+8,308]],"#a9926a",2.8);
  if(!s.rig || beam.state===1)stroke(ctx,[[beam.x-15,beam.y+4],[beam.x+14,beam.y-4]],"#c0a074",4.1);
  stroke(ctx,[[105,308],[160,307],[210,308]],"#8c7357",2.4);
  oval(ctx,106+103*s.center,311,1.6,1.1,"#dfc58e");
  oval(ctx,eye.x,eye.y,4,4.7,"#c59d70");oval(ctx,eye.x,eye.y,2,2.7,"#3a3027");
  spoon(ctx,p[5].x,p[5].y,s.served===0&&s.travel>=.99);
}
function trestle(ctx,waiting){
  stroke(ctx,[[900,422],[904,383],[916,422]],"#665645",3.2);
  stroke(ctx,[[919,422],[924,383],[934,422]],"#6a5743",3.8);
  const end=waiting?[938,371]:[910,345];
  stroke(ctx,[[903,376],end],"#846e52",5);
  oval(ctx,909,374,2.3,2.3,"#b29570");
  for(let i=0;i<3;i++){
    const x=waiting?915+8*i:888+6*i,y=waiting?371-i:414-i;
    oval(ctx,x,y,4.1,2.2,"#7d8e84");oval(ctx,x,y-.8,3.5,1,"#b1b9a0");
  }
}
export function carriage(ctx,r,p){
  if(r.supper.tasted===3)workers(ctx,r);
  if(r.scene===32){emergency(ctx,r,p,poles(ctx,r));return;}
  rigging(ctx,r,p);
  trestle(ctx,r.supper.waiting);
  if(!r.supper.rig)return;
  const {x,y}=poles(ctx,r);stock(ctx,r);
  if(r.supper.stalled && r.supper.fault===20){
    for(let i=0;i<4;i++)oval(ctx,x-9+i,y+6+3*i,1.2,1.8,"#c39256");
    stroke(ctx,[[x-25,y+25],[x-9,y+29],[x+8,y+26]],"#8c7352",2.4);
  }
}
