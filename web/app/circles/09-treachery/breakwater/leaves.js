import { grain, linear, path, stroke } from "../../../scenery/kit/material.js";
import { rope, timber } from "../../../scenery/kit/workshop.js";

const posts=[700,758,870,898];
function iceStrip(ctx,[left,right],bend,load,peak,texture) {
  const mid=(left+right)/2,low=423+bend;
  const strip=new Path2D();
  strip.moveTo(left,423);strip.lineTo(mid,low);strip.lineTo(right,423);
  strip.lineTo(right-1,432);strip.lineTo(mid+7,low+15);strip.lineTo(mid-2,low+10);
  strip.lineTo(left+3,435);strip.closePath();
  path(ctx,strip,linear(ctx,[left,423],[left,low+17],[[0,"#b3b8a7"],[.19,"#69807d"],[.68,"#344449"],[1,"#222c32"]]),"#8a9890");
  grain(ctx,strip,texture);
  stroke(ctx,[[left+3,424],[mid,low+1],[right-2,424]],"#c5c9b5",1.35);
  const top=x=>423+bend*(1-Math.abs(x-mid)*2/(right-left));
  for(const d of [-1,1]){
    const length=Math.min(.91,Math.max(.10,load*.56))*(d>0?right-peak:peak-left);
    const tip=peak+length*d,edge=top(tip)+1;
    stroke(ctx,[[peak,top(peak)+2],[peak+length*d*.31,top(peak)+3],[peak+length*d*.54,edge+1],[tip,edge]],
      load>.67?"#e9e6cb":"#85918a",load>.94?1.9:.9);
    stroke(ctx,[[peak+length*d*.53,edge+1],[peak+length*d*.72,edge+4]],"#a0aaa0",.7);
  }
}
function net(ctx,s) {
  const sag=12+s.bends[1]*.22;
  const top=x=>467+sag*(1-Math.abs((x-814)/56));
  const shape=new Path2D();shape.moveTo(758,467);shape.lineTo(814,467+sag);
  shape.lineTo(870,467);shape.lineTo(870,480);shape.quadraticCurveTo(816,506,758,480);shape.closePath();
  path(ctx,shape,"#48423e","#8a8170");
  ctx.save();ctx.clip(shape);
  for(let x=727;x<895;x+=8){
    stroke(ctx,[[x,460],[x+18,502]],"#9a8972",1.1);
    stroke(ctx,[[x+16,459],[x-9,501]],"#2b2b2a",1.1);
  }
  ctx.restore();rope(ctx,[[758,467],[814,top(814)],[870,467]],2.1);
}
function rungs(ctx,x,texture){
  for(const offset of [-3,3])timber(ctx,[x+offset,424],[x+offset,474],2.4,texture);
  for(let y=431;y<474;y+=8)stroke(ctx,[[x-4,y],[x+4,y-1]],"#b8aa8e",1.6);
}
function rent(ctx,x,d) {
  const shard=new Path2D();
  shard.moveTo(x,423);shard.lineTo(x+d*11,425);shard.lineTo(x+d*5,430);
  shard.lineTo(x+d*9,435);shard.lineTo(x+d*3,432);shard.lineTo(x,448);shard.closePath();
  path(ctx,shard,"#667d7d","#acb6ab");
}
export function leaves(ctx,s,texture) {
  const cut=new Path2D("M748 426 765 425 820 429 879 423 876 484 820 502 750 487Z");
  path(ctx,cut,linear(ctx,[814,423],[814,502],[[0,"#1d2428"],[.66,"#303739"],[1,"#262b2b"]]),"#393e3d");
  net(ctx,s);
  for(const x of [758,870])rungs(ctx,x,texture);
  posts.slice(0,-1).forEach((x,i)=>{
    if(i===1&&s.broken){rent(ctx,758,1);rent(ctx,870,-1);return;}
    iceStrip(ctx,[x,posts[i+1]],s.bends[i],s.loads[i],s.peaks[i],texture);
  });
}

export function shading(ctx,s) {
  const x=s.sledge,ground=s.broken&&!s.cover&&x>=758&&x<870?467:423;
  const gap=Math.max(0,ground-s.top);
  ctx.save();ctx.globalAlpha=.38/(1+gap*.08);
  stroke(ctx,[[x-21,ground+1],[x+21,ground+1]],"#110f0f",3.4);
  ctx.restore();
}
