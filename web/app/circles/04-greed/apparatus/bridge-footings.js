import { oval,rivet,stroke } from "../../../scenery/kit/material.js";
import { ironWheel,rope,timber } from "../../../scenery/kit/workshop.js";
import { tiltingBeam } from "./foundry.js";

function catchNet(ctx) {
  for(let x=292;x<707;x+=12){
    stroke(ctx,[[x,466],[Math.min(x+12,709),473]],"#79634e",1.15);
    stroke(ctx,[[x,473],[Math.min(x+12,709),466]],"#5f534a",1.2);
  }
  rope(ctx,[[291,463],[488,470],[709,463]],2);
}
function wheelBlock(ctx,hub,texture,time){
  const fixed=hub.state===2;
  timber(ctx,[730,401],[754,398],7,texture);
  timber(ctx,[736,400],[744,379],4,texture);
  const angle=fixed?time*.76:-.4;
  ctx.save();ctx.translate(hub.x,hub.y);ctx.rotate(angle);
  ctx.strokeStyle="#432e22";ctx.lineWidth=4;
  ctx.beginPath();ctx.arc(0,0,21,0,Math.PI*2);ctx.stroke();
  for(let n=0;n<8;n++){ctx.rotate(Math.PI/4);stroke(ctx,[[3,0],[19,0]],"#937956",2.3);}
  oval(ctx,0,0,5.5,5.5,fixed?"#be9d64":"#29231e");ctx.restore();
}
function heelLoop(ctx,p){
  const up=p.state===2?7:0;
  rope(ctx,[[p.x-10,p.y+18],[p.x-8,p.y+3-up],[p.x-1,p.y-3-up],[p.x+8,p.y+2],[p.x+10,p.y+17]],2.7);
  for(const dx of [-10,10])rivet(ctx,p.x+dx,p.y+17,2.1);
}
export function footings(ctx,s,texture){
  const [lead,cart,,,,,,near,heel,far,hub]=s.props;
  if(!far || !heel || !hub)return;
  catchNet(ctx);
  timber(ctx,[489,397],[490,464],10,texture);
  timber(ctx,[710,397],[712,465],10,texture);
  tiltingBeam(ctx,{...near,y:near.y+4},291,584,8,texture);
  tiltingBeam(ctx,{...far,y:far.y+3.5},584,709,7,texture);
  ironWheel(ctx,489,397,near.angle);ironWheel(ctx,709,397,far.angle);
  const nose=near.y+95*Math.tan(near.angle),lip=far.y-125*Math.tan(far.angle);
  rope(ctx,[[584,lip+1],[608,275],[661,265],[684,359]],2);
  stroke(ctx,[[566,nose-1],[584,nose],[584,lip]],near.state===2?"#d6ac64":"#77634c",2.8);
  rope(ctx,[[lead.x,lead.y+7],[328,373],[cart.x-27,cart.y-7]],1.4);
  heelLoop(ctx,heel);wheelBlock(ctx,hub,texture,s.reducedMotion?0:s.time);
}
