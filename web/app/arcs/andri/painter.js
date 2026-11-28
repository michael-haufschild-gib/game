import { drawPuppet } from "../../cast/company/puppet.js";
import { wick } from "../../engine/wicks.js";
import { worker } from "../../cast/ensemble/cast.js";
import { wrist } from "../../cast/ensemble/movement.js";
import { floorAt } from "../../cast/ensemble/floor.js";
import { oval, stroke } from "../../cast/company/drawing.js";
import { exhibit, ticket } from "./materials.js";

// Bounds refer to the actual mounted work surfaces; the working pieces above
// them come from the same native geometry that Mara touches.
const TABLES=new Map([
  [4,[643,779,392,423]], [18,[221,384,380,423]], [25,[60,265,403,423]],
  [29,[248,421,407,423]], [51,[61,319,407,423]], [63,[296,652,402,423]],
]);
function bench(ctx,scene) {
  const [left,right,board,floor]=TABLES.get(scene);
  stroke(ctx,[[left+9,floor],[left+15,board-4]],"#4d4036",6);
  stroke(ctx,[[right-12,floor],[right-17,board-3]],"#504337",7);
  stroke(ctx,[[left,board],[left+48,board-1],[right,board-.3]],"#695840",6);
  stroke(ctx,[[left,board-3],[right-13,board-4]],"#ae9874",1.35);
  for(let x=left+20;x<right-15;x+=28){oval(ctx,x,board-1.8,1.1,.75,"#302b28");}
}
function panel(ctx,p) {
  const lower = TABLES.get(p.scene)[2]-4;
  stroke(ctx,[[p.x+4,lower],[p.x+3,p.y+8]],"#6c5b45",3.5);
}
function lamp(ctx,l,r) {
  wick(ctx,(l+r)/2,358,120,.8);
  const gradient=ctx.createRadialGradient((l+r)/2,360,1,(l+r)/2,360,54);
  gradient.addColorStop(0,"rgba(246,186,108,.26)");gradient.addColorStop(1,"rgba(230,161,80,0)");
  ctx.fillStyle=gradient;ctx.fillRect(l-32,305,r-l+65,101);
  stroke(ctx,[[l-12,376],[l-8,343],[r+10,343],[r+14,376]],"#63513c",4.5);
  stroke(ctx,[[l-8,344],[r+9,344]],"#d7b481",1.2);
}
function hawser(ctx,room,p,home) {
  const at=wrist(p,true),end=home-19;
  const floor=floorAt(room.terrain,room.origin+end);
  const hang=Math.max(2,14-Math.abs(end-at.x)*.18);
  stroke(ctx,[[at.x,at.y],[(at.x+end)/2,(at.y+floor-14)/2+hang],[end,floor-14]],"#9f8768",2.3);
  for(const dy of [-4,-1,2])stroke(ctx,[[end-4,floor-13+dy],[end+4,floor-14+dy]],"#a99579",1.2);
}
function performer(ctx,room,role,x,facing) {
  const wardrobe=role==="cutter"?"printer":role;
  const p=worker(room,wardrobe,x,role==="bina"?1.02:1.05,facing);
  const kind=room.props[room.action?.propId]?.kind??0;
  if(kind>=900&&kind<1000){p.head-=.25;p.far[1]-=4;}
  if(role==="bina"){
    if(room.scene===63&&(room.drama.family&(1<<16))){
      p.hand=[2,-48-4*p.work];p.head-=.21;p.lean-=1.1*p.work;
    }
    hawser(ctx,room,p,x);
  }
  drawPuppet(ctx,wardrobe,p);
}
function residents(ctx,r) {
  const filed=r.drama.family>>16;
  if(r.scene===4)performer(ctx,r,"carter",654,1);
  if(r.scene===25)performer(ctx,r,"carter",82,1);
  if(r.scene===29)performer(ctx,r,"bina",274,1);
  if(r.scene===51)performer(ctx,r,"cutter",307,-1);
  if(r.scene===63){
    performer(ctx,r,"bina",389,1);
    if(filed===3)performer(ctx,r,"cutter",475,-1);
  }
}
function paperRegister(ctx,r,props) {
  const held=props.find(p=>p.kind===900&&p.state===1);
  if(!held)return;
  const backing=props.find(p=>[903,904,915,916].includes(p.kind)&&Math.hypot(held.x-p.x,held.y-p.y)<29);
  if(!backing)return;
  const miss=backing.kind===904||backing.kind===916?6:0;
  const shifted=((r.drama.family&512)!==0)!==(backing.kind===915);
  const dx=held.x-backing.x+miss+(shifted?5:0),dy=held.y-backing.y;
  ctx.save();ctx.fillStyle="rgba(222,189,137,.15)";ctx.fillRect(backing.x-22,backing.y-12,44,23);
  stroke(ctx,[[backing.x-9,backing.y-1],[backing.x-5,backing.y+2],[backing.x+3,backing.y]],"#e8d3a4",.9);
  stroke(ctx,[[backing.x-9+dx,backing.y-1+dy],[backing.x-5+dx,backing.y+2+dy],[backing.x+3+dx,backing.y+dy]],"#433830",1.1);
  ctx.restore();
}
function question(ctx,r) {
  if(r.scene!==63)return;
  const f=r.drama.family;
  for(const [i,x] of [322,386].entries()){
    const attempted=(f>>(12+2*i))&3;
    if(!attempted||(f&(1<<(16+i))))continue;
    stroke(ctx,[[x-9,395],[x+6,394],[x+10,397]],"#71574b",1.1);
  }
}
export function drawAndri(ctx,r) {
  if(!TABLES.has(r.scene))return;
  const parts=r.props.filter(p=>p.kind>=900&&p.kind<=922&&p.visible);
  if(!parts.length)return;
  ctx.save();residents(ctx,r);bench(ctx,r.scene);
  if(r.scene===4)lamp(ctx,717,752);
  for(const p of parts){
    if(p.handle===3)panel(ctx,{...p,scene:r.scene});
    if(p.kind===900&&r.scene!==4&&p.state!==1)continue;
    if(p.state!==1)exhibit(ctx,p,r.drama.family);
  }
  for(const p of parts.filter(p=>p.state===1))exhibit(ctx,p,r.drama.family);
  paperRegister(ctx,r,parts);question(ctx,r);ctx.restore();
}
function ticketAtSash(ctx,room,record,t) {
  const a=room.action;
  const facing=room.facing??1;
  const beltX=room.actorX-9*facing, beltY=room.floorY-38;
  const x=t?(1-t)*beltX+t*(a.targetWorldX-room.origin):beltX;
  const y=t?(1-t)*beltY+t*a.targetY:beltY;
  ctx.save();ctx.translate(x,y);ctx.scale(.58,.64);ctx.rotate(-.22*facing);
  ticket(ctx,Boolean(record&512));ctx.restore();
}
export function drawFishTicket(ctx,room) {
  const record=room.drama?.family??0;
  if(room.showMara===false||!(record&2))return;
  const a=room.action;
  const inHand=a&&room.props[a.propId]?.kind===900;
  if(inHand&&a.contacted)return;
  ticketAtSash(ctx,room,record,inHand&&a.phase==="withdraw"?1-a.progress:0);
}
