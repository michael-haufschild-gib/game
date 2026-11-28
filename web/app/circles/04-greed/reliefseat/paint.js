import { oval,stroke } from "../../../cast/company/drawing.js";
import { cast,drawPuppet } from "../../../cast/company/puppet.js";
import { paper,plank,stud,ticket } from "./paper.js";
import { women } from "./women.js";
import { passenger,witnessPassenger } from "./passenger.js";
function room(ctx){
  ctx.save();ctx.beginPath();ctx.moveTo(725,309);ctx.lineTo(861,314);ctx.lineTo(1004,393);
  ctx.lineTo(1015,423);ctx.lineTo(960,482);ctx.lineTo(929,483);
  ctx.lineTo(808,363);ctx.lineTo(725,363);ctx.closePath();ctx.clip();
  ctx.fillStyle="#464535";ctx.fillRect(724,308,294,181);
  paper(ctx,"green-office",719,302,306,191);
  ctx.fillStyle="rgba(29,29,25,.22)";ctx.fillRect(724,308,294,181);ctx.restore();
  plank(ctx,[[722,362],[808,363],[928,482],[960,482],[1015,423]],3.8);
  plank(ctx,[[731,308],[861,314],[1006,393]],4.4);
  plank(ctx,[[810,344],[868,400],[924,456]],3.5);
}
function account(ctx,s,props){
  plank(ctx,[[891,442],[902,439],[910,437]],4);
  const tag=props.get(2100);if(tag)ticket(ctx,tag.x,tag.y);
  for(let group=0;group<3;group++)for(let i=0;i<10;i++){
    const x=799+i*2.2,y=317+group*2.2;
    stroke(ctx,[[x,y],[x+.35,y+1.2]],"#d0b887",.68);
  }
  oval(ctx,895,433,2.1,1.9,s.credit?"#bca773":"#62543d");
  stroke(ctx,[[809,318],[808,314],[807,311]],"#8b7655",1);
}
function linked(ctx,s,props){
  const a=props.get(2101),shoe=props.get(2103),joint=props.get(2105);
  if(!a||!shoe||!joint)return;
  const chain=[[a.x,a.y],[764,304],[810,308],[s.seatX,s.seatY-6]];
  stroke(ctx,chain,"#393735",3.6);
  ctx.save();ctx.setLineDash([2.4,1.5]);stroke(ctx,chain,"#bcac8c",1.55);ctx.restore();
  for(const [x,y] of [[764,304],[810,308]])stud(ctx,x,y,1.2);
  plank(ctx,[[shoe.x-5,shoe.y+3],[shoe.x+4,shoe.y-3],[shoe.x+7,shoe.y+2]],2.7);
  stroke(ctx,[[joint.x,joint.y],[870,383],[s.seatX,s.seatY]],"#aa9270",1.25);
  const grip=props.get(2109);
  stroke(ctx,[[807,338],[905,429],[909,411],[s.seatX,s.seatY+2]],"#967d5a",1.45);
  plank(ctx,[[grip.x-4,grip.y-3],[grip.x+4,grip.y+3]],3.3);
  plank(ctx,[[869,418],[877,418],[880,414]],3.2);
}
function cushion(ctx,x,y,width,pegs){
  ctx.fillStyle="#495744";ctx.beginPath();ctx.roundRect(x-width/2,y-13,width,14,3);ctx.fill();
  stroke(ctx,[[x-width/2,y],[x-width/2,y-11],[x+width/2,y-12],[x+width/2,y]],"#b19560",1.2);
  for(const side of [-1,1]){
    const k=side<0?0:1,dx=side*width*.4;
    stroke(ctx,[[x+dx,y+7],[x+dx,y-9]],"#735941",1.9);
    stud(ctx,x+dx,y-2-(1-pegs[k])*15,.7);
  }
}
function seat(ctx,s){
  const x=s.seatX,y=s.seatY,width=14+24*s.turn;
  ctx.save();ctx.translate(x,y);ctx.rotate(s.angle);
  plank(ctx,[[-width*.50,3],[width*.55,2]],4);
  for(let i=-2;i<=2;i++)stroke(ctx,[[i*width*.16-4,-2],[i*width*.16+3,1]],"#c2a274",1.3);
  stroke(ctx,[[-6,-1],[-3,1],[2,-1]],"#9c6455",1.7);
  if(s.broadside){
    oval(ctx,-13,-9,4.6,2.2,"#c0b18a");stud(ctx,-13,-9,.32);
  }
  ctx.restore();
  const free=s.left<.13 && s.right<.13;
  if(free)cushion(ctx,...passenger(s).back,29,[0,0]);
  else cushion(ctx,x,y-14,width,[s.left,s.right]);
}
function clerk(ctx,s){
  const p=cast(909,464,.72,-1);
  p.hand=[16,-40];p.far=[4,-33];p.head=s.credit?-.16:.07;
  drawPuppet(ctx,"clerk",p);
  plank(ctx,[[892,444],[904,444],[911,441]],2.8);
}
function upper(ctx,r,s,p){
  const t=r.reducedMotion?0:r.time;
  clerk(ctx,s);linked(ctx,s,p);witnessPassenger(ctx,s,t);
  seat(ctx,s);women(ctx,s,t);account(ctx,s,p);
  const tack=p.get(2110);if(tack)stud(ctx,tack.x,tack.y);
  const pilot=p.get(2112);
  if(pilot){
    stroke(ctx,[[924,456],[889,423],[pilot.x,pilot.y],[855,385]],"#7a654c",1.4);
    plank(ctx,[[pilot.x-4,pilot.y+3],[pilot.x+3,pilot.y-3-s.angle*20]],2.7);
  }
  const stool=p.get(2118);
  if(stool){
    const {x,y}=stool;
    plank(ctx,[[x-4,y+1],[x-6,y+22]],2.4);plank(ctx,[[x+4,y+1],[x+7,y+22]],2.4);
    plank(ctx,[[x+1,y],[x,y+16]],2);plank(ctx,[[x-8,y],[x+8,y]],3.5);
  }
}
function desk(ctx,s,p){
  plank(ctx,[[18,445],[34,451],[43,446]],4.4);
  const blank=p.get(2102);if(blank?.visible)ticket(ctx,blank.x,blank.y,true);
  if(s.blank)stroke(ctx,[[29,447],[36,449]],"#dad2b1",.9);
}
function telltale(ctx,s){
  if(!s.ending)return;
  plank(ctx,[[143,345],[170,342]],3.2);
  stroke(ctx,[[121,320],[144,319],[156,337]],"#947858",1.2);
  oval(ctx,156,337,6.6,5.8,"#735d43");stud(ctx,156,337,.7);
  const end=s.ending===1?[145,329]:[166,334];
  stroke(ctx,[[156,337],end],"#dbc69b",1.6);
  for(let i=0;i<3;i++)stroke(ctx,[[146+i*7,343],[148+i*7,340]],"#bda778",1);
}
export function paintReliefSeat(ctx,r){
  const s=r.reliefseat;if(!r.started || !s)return;
  const p=new Map(r.props.filter(q=>q.kind>=2100 && q.kind<2200).map(q=>[q.kind,q]));
  ctx.save();ctx.beginPath();ctx.rect(0,0,960,540);ctx.clip();
  if(r.scene===26)telltale(ctx,s);
  else{
    ctx.save();if(r.scene===25)ctx.translate(-960,0);room(ctx);ctx.restore();
    if(r.scene===24)upper(ctx,r,s,p);else desk(ctx,s,p);
  }
  ctx.restore();
}
