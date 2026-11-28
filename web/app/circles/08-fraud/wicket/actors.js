import { cast,drawPuppet } from "../../../cast/company/puppet.js";
import { wrist } from "../../../cast/ensemble/movement.js";
import { boards,callerPose,clerkPose,fingers,shoes } from "./blocking.js";
import { blank,offeredScrap } from "./layout.js";
import { originalUnderThumb } from "./worn-copy.js";
import { drawReply } from "./refusal.js";
import { cut,salt } from "./wood.js";

export function seated(ctx,role,[x,y,face,cloth=.99],reach){
  const b=cast(x,y,cloth,face);
  b.profile=1;b.lean=1;b.dip=3;b.head=.16;b.far=[4,-35];
  if(reach)fingers(b,reach);
  drawPuppet(ctx,role,b);
  return b;
}
export function child(ctx,r,x,at,high){
  const plank=r.props.find(p=>p.kind===1400),edge=plank.x-21;
  const height=wx=>high&&wx>=edge&&wx<plank.x+23?plank.y-7:boards(r,wx);
  const home=high?Math.max(edge+9,x):x;
  const p=cast(home,height(home),.84,1);p.profile=1;
  p.lean=high?2.2:1.2;p.dip=1;p.head=high?-.06:-.15;p.far=[5,-36.3];
  shoes(p,height,home,false);fingers(p,at);
  drawPuppet(ctx,"girl",p);originalUnderThumb(ctx,p);salt(ctx,wrist(p));
}
export function caller(ctx,r,texture){
  const s=r.wicket;
  if(s.passed||s.walk>=1)return;
  const p=callerPose(r),hand=wrist(p);
  if(!s.walk){
    const paper=offeredScrap(hand);
    ctx.save();ctx.translate(paper.x,paper.y);ctx.rotate(paper.angle);ctx.scale(paper.scale,paper.scale);
    cut(ctx,blank,[0,0],["#a99c80","#d0c3a2"],texture);ctx.restore();
  }
  drawPuppet(ctx,"girl",p);originalUnderThumb(ctx,p);salt(ctx,hand);
}
export function clerk(ctx,r){
  const s=r.wicket;
  if(r.drama?.wicketClerk&&(s.passed||s.walk>=1))return;
  const p=clerkPose(r);drawPuppet(ctx,"clerk",p);drawReply(ctx,r,p);
}
