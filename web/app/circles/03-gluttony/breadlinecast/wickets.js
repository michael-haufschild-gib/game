import { castSheet } from "../../../cast/shades/paper.js";
import { rawToWorldY } from "../../../scenery/plates/registration.js";
import { oval,stroke } from "../../../cast/company/drawing.js";
import { faceAt,lipSleeve,stillLife } from "./paper.js";
import { openedSacking,tinShift,womenAt } from "./answer.js";
import { lever,millerPalm } from "../breadrace/miller.js";

const bounds=[291,207,181,73];
export const wicketBounds=room=>room.scene===15?bounds:null;
function opened(ctx,points){
  ctx.beginPath();ctx.moveTo(...points[0]);
  for(const p of points.slice(1))ctx.lineTo(...p);
  ctx.closePath();ctx.clip();
}
function marks(ctx,x,y,turned){
  ctx.save();ctx.translate(x,y);ctx.rotate(-.10+.18*turned);
  ctx.fillStyle="#897050";ctx.fillRect(-9,-2.4,16.5,4.5);
  for(const o of [-4,-1.8,2.5])stroke(ctx,[[o,-1.7],[o+1,-.1]],"#43352b",.65);
  ctx.restore();
}
function miller(ctx,art,s,room){
  const m=s.meal,wet=s.look*m.wetMark,sink=m.sampleDepth*s.look;
  const rubbing=(1-s.look)*(.5+.5*Math.sin(s.time*1.05));
  const hand=[346.5+rubbing*6+8*s.look,271-rubbing*.7-wet*(7-4*sink)-s.take*3];
  const far=millerPalm(room);lever(ctx,far);
  ctx.save();
  opened(ctx,[[298,201],[377,201],[377,272],[298,272.2]]);
  faceAt(ctx,art,0,{x:337,y:273.5,size:1.17,far,hand,
    head:.18*(1-wet)-.19*s.offer+.24*sink,lean:.025+.067*sink});
  ctx.restore();marks(ctx,345,272.3,s.offer);
}
function bowls(ctx,art,s,room){
  const {crumb,offered,lower}=s,heard=room.drama?.breadListening;
  const [a,b]=womenAt(s,room.actorX,heard),shift=tinShift(heard,s);
  ctx.save();
  opened(ctx,[[413,217],[469.4,217],[469.4,272.7],[413,273.2]]);
  faceAt(ctx,art,1,a);faceAt(ctx,art,2,b);
  ctx.restore();
  stillLife(ctx,art,"pewter",414.8,275.1,12.4);
  stillLife(ctx,art,"tin",423.4+shift,275.5,13.3);
  openedSacking(ctx,heard,s);
  stillLife(ctx,art,"loaf",458.1,275.8,14.5);
  if(offered)stillLife(ctx,art,"crumb",crumb[0]+shift,crumb[1],4.8);
  if(lower>.02){
    ctx.beginPath();ctx.ellipse(423.4+shift,271.1,5.9,1.08,0,.05,Math.PI-.05);
    ctx.strokeStyle="#986f4b";ctx.lineWidth=.6;ctx.stroke();
  }
  if(heard?.reply){
    const first=heard.role==="tecla",p=first?a:b;
    ctx.save();ctx.beginPath();ctx.rect(first?412:442,266,26,9);ctx.clip();
    lipSleeve(ctx,first?1:2,p);ctx.restore();
  }
}
export function breadWickets(ctx,room){
  const s=room.breadHands;
  if(!s)return;
  const art=castSheet("the-fourth-bowl");
  if(!art)return;
  const scale=rawToWorldY(15,419,274)/274;
  ctx.save();ctx.scale(1,scale);
  oval(ctx,422,275,12.8,1.15,"rgba(46,34,30,.43)");
  miller(ctx,art,s,room);bowls(ctx,art,s,room);
  ctx.restore();
}
