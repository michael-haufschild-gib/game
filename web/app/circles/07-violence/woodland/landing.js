import { oval,rivet,stroke } from "../../../scenery/kit/material.js";
import { ironWheel,rope,timber } from "../../../scenery/kit/workshop.js";
import { carrier,cut,sleeve } from "./material.js";
import { paintParrot } from "./parrot.js";
const flat=(s,x)=>377+(x-s.pivot)*Math.tan(s.roll);
function leaf(ctx,x,y,turn,texture){
  ctx.save();ctx.translate(x,y);ctx.rotate(turn);
  cut(ctx,"M-26 1Q-17-15-5-15L-2-12 5-16 21-12 27-6 15-4 11 0 4-1-4 4-14 3Z","#696d50","#aa9e75",texture);
  stroke(ctx,[[-25,2],[-8,-6],[4,-8],[21,-10]],"#b6ac83",.95);ctx.restore();
}
function wrap(ctx,x,y,texture){
  ctx.save();ctx.translate(x,y);
  cut(ctx,"M-22-5 -11-3 -3-1 9-6 20-8 18 1 9 5 -4 7 -15 4Z","#8a7c64","#b8a789",texture);
  for(const d of [0,3,6])stroke(ctx,[[-18+d,-2],[-16+d,1],[-15+d,4]],"#c3b799",.95);
  ctx.restore();
}
function drops(ctx,s,x,y){
  if(s.age<.49||s.age>2.18)return;
  for(let n=0;n<6;n++){
    const t=s.age-.49-n*.045;
    if(t<0)continue;
    const start=x-5+n*2,aim=start-17+n*4;
    const arc=.69;
    const depth=t<arc?y-13-40*t+181*t*t:411+Math.min(10,(t-arc)*8);
    const step=Math.min(1,(t-arc)/(2.15-.49-n*.045-arc));
    const px=t<arc?start+(aim-start)*t/arc:aim+(779-aim)*step;
    if(t<arc||step<1)oval(ctx,px,Math.min(461,depth+Math.max(0,step-.89)*390),1.35,1.7,"#ccbe99");
  }
}
function workingStick(ctx,s,texture){
  const left=flat(s,787),right=flat(s,924);
  timber(ctx,[787,left],[924,right],6.8,texture);
  timber(ctx,[803,409],[912,409],4.6,texture);
  const x=s.pivot;
  timber(ctx,[x-8,396],[x,379],5,texture);timber(ctx,[x+8,396],[x,379],5,texture);
  ironWheel(ctx,x,400,x*.14);rivet(ctx,x,379,2.1);
  for(const [bit,board,x] of [[1,652,837],[2,708,879]]){
    const y=flat(s,x),slack=(s.boards&bit)?0:9;
    rope(ctx,[[board,399],[board+22,411+slack],[x-20,410],[x,y+2]],1.35);
  }
  stroke(ctx,[[781,413],[858,411],[921,407]],"#978978",3.1);
  stroke(ctx,[[779,415],[779,436]],"#7d7363",2.1);
}
function tremble(s){
  if(s.age<=.47||s.age>=1.3)return 0;
  return Math.sin((s.age-.47)*35)*Math.sin((s.age-.47)*3.78);
}
export function landing(ctx,r,texture){
  const s=r.woodland;workingStick(ctx,s,texture);
  const road=s.choice||s.landed,at=road===1?809:897,y=flat(s,at);
  const ease=s.landed?Math.min(1,s.age/.45):0;
  if(s.sight)carrier(ctx,at+44,388,-.08+.18*ease,texture);
  sleeve(ctx,[828,366],1,true,.84,texture);
  if(s.sight)sleeve(ctx,[at+28-ease*10,374+ease*2],-1,false,.6,texture);
  sleeve(ctx,[at+16+8*(1-ease),377],-1,false,.82,texture);
  if(!road)return;
  if(road===1)wrap(ctx,at,y-2,texture);
  else{
    timber(ctx,[at-20,y],[at+12,y-3],3.2,texture);
    leaf(ctx,at-4,y-27,s.roll,texture);
  }
  if(!s.landed)return;
  const shake=tremble(s);
  const gaze=Math.max(-1,Math.min(1,(r.actorX-at)/66));
  ctx.save();ctx.translate(at+1,y-8);paintParrot(ctx,{size:1.03,shake:r.reducedMotion?0:shake,
    spread:.15*(1-ease)+Math.min(.28,Math.abs(s.velocity[0])*.3),turn:gaze*.27,beak:Math.max(0,1-Math.abs(s.age-1.9)*5),grip:ease});
  ctx.restore();if(!r.reducedMotion)drops(ctx,s,at,y);
}
