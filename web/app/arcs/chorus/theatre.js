import { oval, stroke } from "../../cast/company/drawing.js";
import { ground } from "../../game/drama/stage.js";
import { paintFitting,timber } from "./instruments.js";
import { pipework } from "./borework.js";
import { members } from "./company.js";

function frame(ctx,s,blue,house){
  const floor=(x)=>ground(s.terrain,s.origin+x);
  const y=Math.max(blue.y,house.y)+47;
  for(const x of [blue.x-9,house.x-9]){
    timber(ctx,[[x,floor(x)],[x+2,y],[x,y-48]],4.3);
  }
  timber(ctx,[[blue.x-13,y],[house.x-6,y-1]],4.8);
  const above=Math.min(blue.y,house.y)-28;
  timber(ctx,[[blue.x-18,blue.y+6],[blue.x-24,blue.y+6],[blue.x-24,above],[house.x-25,above],[house.x-25,house.y+6],[house.x-18,house.y+6]],4.3);
  return above;
}
function airColumn(ctx,slider){
  const y=slider.y+4;
  timber(ctx,[[72,y],[239,y]],7);
  stroke(ctx,[[77,y],[slider.x,y]],"#aa9075",4.6);
  for(let x=87;x<234;x+=16)stroke(ctx,[[x,y+6],[x,y+9]],"#8e775b",1.1);
}
function cylinder(ctx,old,c){
  ctx.save();ctx.translate(old.x+22,old.y-21);
  const shut=(c.score&4096)!==0;
  ctx.fillStyle=shut?"#646865":"#846e54";ctx.fillRect(-15,-8,30,14);
  for(let x=-12;x<15;x+=4)stroke(ctx,[[x,-7],[x-2,5]],shut?"#7d817d":"#b09b74",.8);
  oval(ctx,16,0,3.6,7.4,"#a58b67");ctx.restore();
}
export function drawChorus(ctx,s){
  const c=s.drama?.chorus;
  if(!c)return;
  const pieces=s.props.filter(p=>p.kind>=1000&&p.kind<=1022&&p.visible);
  const by=(id)=>pieces.find(p=>p.kind===id);
  const blue=by(1001),house=by(1002);
  if(!blue||!house)return;
  ctx.save();members(ctx,s,blue,house,c);
  const above=frame(ctx,s,blue,house);
  pipework(ctx,s,blue,house,above,by);
  if(s.scene===12)airColumn(ctx,by(1011));
  if(s.scene===36)cylinder(ctx,by(1012),c);
  for(const p of pieces.filter(p=>p.handle===3))paintFitting(ctx,p,c);
  for(const p of pieces.filter(p=>p.handle!==3))paintFitting(ctx,p,c);
  ctx.restore();
}
