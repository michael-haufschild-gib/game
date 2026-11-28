import { oval,stroke } from "../../../cast/company/drawing.js";
import { bowl,dent,wicker } from "./ceramic.js";
import { onlookers,tableHands,washer } from "./room.js";
import { piece } from "./stock.js";

function board(ctx,pts,w=5){
  stroke(ctx,pts,"#312b27",w+2);
  stroke(ctx,pts,"#7b664b",w);
  stroke(ctx,pts.map(([x,y])=>[x,y-1.4]),"#a99170",.85);
}
function panel(ctx,s){
  const frame=[[823,388],[901,386],[1144,392],[1222,409],[1174,483],[1145,497],[900,497],[850,424]];
  ctx.save();ctx.beginPath();ctx.moveTo(...frame[0]);
  for(const pt of frame.slice(1))ctx.lineTo(...pt);
  ctx.closePath();ctx.clip();ctx.fillStyle="#3a3430";ctx.fillRect(821,383,410,120);
  piece(ctx,"lower-wall",818,381,409,125);
  ctx.fillStyle="rgba(13,18,18,.16)";ctx.fillRect(821,383,410,120);
  ctx.restore();
  board(ctx,[[824,389],[899,387],[1144,393],[1222,410]],5);
  board(ctx,[[841,399],[902,492],[1148,492],[1228,423]],3);
  board(ctx,[[828,371],[919,434],[990,457]],3);
  stroke(ctx,[[746,355],[884,384],[1088,443]],"#99886c",1.3);
  const dog=s.cups?482:472;
  stroke(ctx,[[919,444],[919,477],[1002,483],[1091,484],[1117,483],[1117,dog]],"#8b7761",1.7);
  board(ctx,[[1112,484],[1117,dog],[1122,dog-1]],2.4);
  for(const [x,y] of [[746,356],[1088,445]]){
    oval(ctx,x,y,3.4,3.4,"#897055");oval(ctx,x,y,1.5,1.5,"#393431");
  }
}
function upper(ctx,room,s,props){
  const pivot=[742,365],delta=s.tilt*48;
  board(ctx,[[701,404],[711,369],[779,361],[790,400]],3.7);
  board(ctx,[[688,pivot[1]-delta*.62],[831,pivot[1]+delta]],4.3);
  oval(ctx,...pivot,3.9,3.9,"#b7a07b");
  const p=props.get(1801);
  if(!p)return;
  for(let n=0;n<4;n++)bowl(ctx,p.x,p.y-2.7*n,false,false,18.5);
  board(ctx,[[735,337],[748,337],[788,352]],3);
  board(ctx,[[810,362],[821,363],[830,368]],3.5);
  board(ctx,[[776,406],[786,406],[841,399],[860,395]],3);
  tableHands(ctx,s,room);
  const dish=props.get(1800);
  if(dish?.visible)bowl(ctx,dish.x,dish.y,true,s.fed && s.bite>.7);
  const cups=props.get(1804);
  board(ctx,[[912,447],[922,448],[926,442]],3);
  board(ctx,[[928,467],[941,468],[945,461]],3);
  if(cups)wicker(ctx,cups.x,cups.y);
}
function cloth(ctx,s){
  ctx.fillStyle="#9b977a";ctx.beginPath();ctx.moveTo(27,456);ctx.lineTo(43,447);
  ctx.lineTo(108,447);ctx.lineTo(104,461);ctx.lineTo(32,465);ctx.closePath();ctx.fill();
  for(let i=0;i<8;i++)stroke(ctx,[[34+i*9,456],[39+i*9,450]],"#b0a88b",.46);
  dent(ctx,43,458,6,0,true);
  dent(ctx,86,458,11.7,1.2+(s.twist-.69)*5);
  if(s.place===5 && !s.matched)dent(ctx,86,457,11.7,1.2);
  board(ctx,[[31,480],[112,480]],2);
  const knob=31+80*s.twist;
  stroke(ctx,[[knob,479],[83,465]],"#8b7858",1.3);
  oval(ctx,knob,479,3.7,2.5,"#c4a36c");
  stroke(ctx,[[101,447],[104,438],[108,439]],"#d1c4a0",2.5);
}
function frame(ctx,s){
  const top=463-38*s.rack;
  board(ctx,[[147,479],[151,465],[160,top],[178,top-2]],3.7);
  for(const x of [153,161,169])bowl(ctx,x,top-4,false,false,13);
  const rail=133+66*s.screen;
  ctx.fillStyle="rgba(124,111,84,.87)";ctx.fillRect(rail-12,428,21,48);
  for(let k=0;k<4;k++)stroke(ctx,[[rail-11+k*6,430],[rail-10+k*6,474]],"#aa9679",.65);
  board(ctx,[[rail-13,428],[rail+10,428],[rail+8,479],[rail-10,479],[rail-13,428]],2.1);
  stroke(ctx,[[119,470],[119,445],[127,438]],"#b5a17c",1.4);
  board(ctx,[[120,447],[128,448],[134,442]],2.3);
}
function impression(ctx,s){
  const small=s.place===4,x=small?43:86,y=465;
  if(!small && s.place!==5)return;
  ctx.fillStyle=s.proof?"#c4ba96":"#ab9c7e";
  ctx.beginPath();ctx.moveTo(x-16,y-2);ctx.lineTo(x+17,y-3);
  ctx.lineTo(x+13,y+8+s.proof*2);ctx.lineTo(x-15,y+8);ctx.closePath();ctx.fill();
  dent(ctx,x,y+3,small?6:11.7,1.2+(s.twist-.69)*5,small);
  ctx.save();ctx.translate(x,y+3);ctx.scale(1,.42);
  ctx.beginPath();ctx.arc(0,0,11.7,1.64,7.36);
  ctx.strokeStyle=s.matched?"#66523a":"#537078";ctx.lineWidth=1.8;ctx.stroke();ctx.restore();
}
function lower(ctx,r,s,p){
  const t=r.reducedMotion?0:r.time;
  board(ctx,[[175,435],[197,435],[206,429]],3.2);
  board(ctx,[[178,435],[177,442]],2.7);
  board(ctx,[[203,483],[216,480],[221,476]],3.5);
  board(ctx,[[176,409],[193,410]],3.1);
  washer(ctx,s,t);onlookers(ctx,s,t);cloth(ctx,s);frame(ctx,s);
  for(const [kind,blue] of [[1807,true],[1815,false]]){
    const q=p.get(kind);
    if(q?.visible)bowl(ctx,q.x,q.y,blue,blue?Boolean(s.fed):s.dinner<.85,blue?25:20);
  }
  impression(ctx,s);
  if(s.proof){
    stroke(ctx,[[87,455],[90,452],[95,450]],"#d2bd96",1.3);
  }
}
export function paintScullery(ctx,room){
  const s=room.scullery;
  if(!room.started || !s)return;
  const p=new Map(room.props.filter(q=>q.kind>=1800 && q.kind<1900).map(q=>[q.kind,q]));
  ctx.save();ctx.beginPath();ctx.rect(0,0,960,540);ctx.clip();
  ctx.save();if(room.scene===20)ctx.translate(-960,0);
  panel(ctx,s);ctx.restore();
  if(room.scene===19)upper(ctx,room,s,p);
  if(room.scene===20)lower(ctx,room,s,p);
  ctx.restore();
}
