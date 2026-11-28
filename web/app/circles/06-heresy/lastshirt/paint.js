import { oval,stroke } from "../../../cast/company/drawing.js";
import { performer } from "../../../engine/performers.js";
import { wetShirt } from "./garment.js";
import { stamp } from "./stock.js";
import { woman } from "./women.js";
const clamp=v=>Math.min(1,Math.max(0,v));
const lerp=(a,b,t)=>a+(b-a)*t;
const between=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)];
function rail(ctx){
  stroke(ctx,[[27,424],[32,405],[119,387],[143,394],[144,409]],"#615547",3);
  stroke(ctx,[[30,406],[50,414],[124,399],[143,392]],"#a29883",2.8);
  stroke(ctx,[[50,413],[50,422]],"#675e53",3.4);
}
function heldEnd(i,b,state,o){
  if(state.sink){
    const offered=[b.x+[1,-16][i],b.feet-[58,42][i]];
    return between(offered,[b.x+[18,-4][i],b.feet-[36,37][i]],state.fit);
  }
  if(state.open>=1)return [b.x+[10,-9][i],b.feet-[40,36][i]];
  const first=state.cloth[i*4];
  return [i?Math.max(b.x-26,first[0]-o):first[0]-o,first[1]];
}
function pose(i,b,state,o){
  const far=[b.x+[-12,10][i],b.feet-[32,31][i]];
  if([5,6].includes(b.mode))far.splice(0,2,b.anchor,b.top+1);
  const dip=state.sink?Math.sin(state.fit*Math.PI)*.65:Math.min(.4,Math.abs(b.vx)/260);
  const crouch=state.open<1?.7*(1-state.open):dip;
  const worn=state.route===1 && i===0 && state.fit>.47;
  return {far,near:heldEnd(i,b,state,o),worn,crouch,gaze:state.sink?.12:-.08};
}
function exposedShirt(ctx,state,origin){
  if(state.fit>=1)return;
  const a=state.people[state.route===2?1:0],gather=state.fit;
  const nodes=state.cloth.map(([x,y,hx,hy])=>[lerp(x,a.x,gather)-origin,lerp(y,a.feet-45,gather),
    lerp(hx,a.x+4,gather)-origin,lerp(hy,a.feet-22,gather)]);
  const xs=nodes.flatMap(n=>[n[0],n[2]]),edge=Math.min(...xs),end=Math.max(...xs);
  const feet=Math.max(...nodes.map(n=>n[3]))+1;
  performer(ctx,(edge+end)/2,feet,Math.max(.8,(end-edge+18)/144),ink=>wetShirt(ink,nodes));
}
function caneBow(ctx,b){
  stroke(ctx,[[b.x+5,b.feet-29],[b.x-7,b.feet-41],[b.x-16,b.feet-42],[b.x-21,b.feet-36]],"#554530",3.5);
  stroke(ctx,[[b.x+5,b.feet-30],[b.x-7,b.feet-42],[b.x-16,b.feet-43],[b.x-21,b.feet-37]],"#b29c78",1.8);
}
function basket(ctx,b){
  if(stamp(ctx,"basket",b.x-34,b.feet-32,34,21))return;
  oval(ctx,b.x-20,b.feet-13,14,8,"#755736");
  stroke(ctx,[[b.x-32,b.feet-16],[b.x-28,b.feet-29],[b.x-16,b.feet-30],[b.x-7,b.feet-16]],"#ad8c65",1.8);
}
function sling(ctx,x,y){
  if(stamp(ctx,"sling",x-24,y-3,44,32))return;
  stroke(ctx,[[x-23,y],[x,y+1],[x+18,y-2]],"#b29d76",3);
  oval(ctx,x-3,y+12,19,12,"#aba08b");
}
function journey(ctx,s,scene,o){
  if(scene===39)rail(ctx);
  const people=s.people.map(b=>({...b,x:b.x-o,anchor:b.anchor-o}));
  for(const [i,b]of people.entries()){
    if(b.x< -48 || b.x>1008)continue;
    woman(ctx,i,b,pose(i,b,s,o));
    if(!i)basket(ctx,b);
    if(i && s.sink)caneBow(ctx,b);
  }
  exposedShirt(ctx,s,o);
  if(s.route===2 && s.fit>.12){
    const b=people[1];ctx.save();ctx.globalAlpha=clamp((s.fit-.12)/.6);sling(ctx,b.x+3,b.feet-37);ctx.restore();
  }
}
function bundle(ctx,x,y,blue){
  oval(ctx,x,y,7.1,4.5,blue?"#51647c":"#ab9f89");
  stroke(ctx,[[x-6,y-1],[x-1,y-5],[x+5,y-2]],"#c8bc9e",1);
  stroke(ctx,[[x-1,y-4],[x+1,y+4]],"#796449",1);
}
function parcels(ctx,s,work){
  for(let i=0;i<2;i++){
    const moved=i<s.visits;
    const t=!moved && i===s.visits?clamp(work*1.3):0;
    bundle(ctx,moved?702+i*8:lerp(724+i*7,702+i*8,t),moved?396:400-11*Math.sin(t*Math.PI),i===0);
  }
}
function thaw(ctx,s){
  const work=s.work,reach=Math.sin(work*Math.PI),worn=s.route===1;
  const b=(x,face)=>({x,feet:423,walked:0,vx:0,mode:0,facing:face});
  const left=b(715,1),right=b(758,-1);
  stroke(ctx,[[691,399],[738,397],[756,393]],"#829292",4);
  stroke(ctx,[[693,399],[695,420],[749,414],[754,394]],"#514c46",2);
  if(worn)stroke(ctx,[[725+s.visits*7,396],[754,392]],"#9daeb1",3.6);
  for(const [i,person]of [left,right].entries()){
    const far=[person.x-10,person.feet-31];
    const near=i?[747-reach*10,391-reach*6]:[worn?741+reach*9:727+reach*8,392-reach*7];
    woman(ctx,i,person,{far,near,worn:worn&&!i,crouch:.3+reach*.7,gaze:.18});
  }
  if(!worn)sling(ctx,730,395-reach*4);
  if(!worn)parcels(ctx,s,work);
}
export function drawLastShirt(ctx,room){
  const s=room.lastshirt;if(!s)return;
  ctx.save();ctx.beginPath();ctx.rect(0,0,960,540);ctx.clip();
  if(s.emptySink)rail(ctx);
  else if(room.scene===56)thaw(ctx,s);
  else journey(ctx,s,room.scene,room.origin);
  ctx.restore();
}
