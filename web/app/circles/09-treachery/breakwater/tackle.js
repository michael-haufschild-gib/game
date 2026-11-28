import { coverGlass } from "./hit-shapes.js";
import { lidOutline, stockOutline } from "./outlines.js";
import { grain, oval, path, rivet, stroke } from "../../../scenery/kit/material.js";
import { ironWheel, rope, timber } from "../../../scenery/kit/workshop.js";

const LID=new Path2D(lidOutline.svg);
const STOCK=new Path2D(stockOutline.svg);
function bight(ctx,x,y,scale) {
  ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
  rope(ctx,[[0,-3],[4,0],[5,5],[2,8],[-3,7],[-5,3],[-3,-1],[0,-3]],1.7);
  ctx.restore();
}
export function cover(ctx,room,texture) {
  const s=room.breakwater,p=room.props.find(e=>e.kind===1302);
  const held=p.state===1;
  for(const x of [756,871]){
    timber(ctx,[x,443],[x,422],5.3,texture);
    stroke(ctx,[[x-7,420],[x-7,423],[x+5,423],[x+5,420]],"#c0b494",2.2);
  }
  rope(ctx,[[732,379],[730,394],[741,405],[756,419]],1.45);
  if(s.cover&&!held)rope(ctx,[[754,420],[737,415],[733,407],[728,408],[733,413],[741,414]],1.55);
  ctx.save();
  if(s.cover&&!held){ctx.translate(755,422);ctx.scale(.99,1);}
  else {ctx.translate(p.x,p.y);ctx.rotate(held?-.20:-1.03);ctx.scale(.88,1);}
  path(ctx,LID,"#795b43","#bca279");grain(ctx,LID,texture);
  for(const x of [11,25,90,108])rivet(ctx,x,0,1.65);
  for(const x of [15,22,29])stroke(ctx,[[x,-5],[x+2,1],[x+7,1]],"#647988",1.65);
  oval(ctx,1,0,4.2,2.4,"#c1af83");oval(ctx,1,0,2.7,1.25,"#4a4032");
  stroke(ctx,[[1,-2],[42,-3],[62,-1],[111,-3]],"#b39973",.9);ctx.restore();
}
function stock(ctx,s,texture){
  ctx.save();ctx.translate(s.sledge,s.top);
  if(!s.route){path(ctx,STOCK,"#59483c","#a18d70");grain(ctx,STOCK,texture);}
  for(const x of [-16,13])timber(ctx,[x,-11],[x,0],4.2,texture);
  stroke(ctx,[[-25,-4],[-21,-1],[-10,0],[18,-1],[24,-5]],"#98a29a",2.1);
  if(!s.route)path(ctx,new Path2D(coverGlass.svg),s.shards?"#8a9291":"#a2b2a9","#c1b69b");
  if(s.shards&&!s.route)stroke(ctx,[[2,-32],[0,-28],[4,-27],[1,-23]],"#423d3c",1.35);
  oval(ctx,11,-15,4.6,3.4,"#af9d83");oval(ctx,11,-15,2.4,1.65,"#443b35");
  rope(ctx,[[10,-15],[15,-36],[18,-33],[19,-21]],1.3);
  ctx.restore();
}
function frame(ctx,texture) {
  for(const x of [694,891]) {
    timber(ctx,[x,423],[x-3,299],7.8,texture);
    timber(ctx,[x-3,329],[x+(x===694?24:-28),302],4.8,texture);
  }
  timber(ctx,[677,303],[906,299],8,texture);
  for(const [x,y] of [[698,311],[891,311],[890,345]])ironWheel(ctx,x,y,.25);
}
function harness(ctx,room){
  const s=room.breakwater;
  const p=kind=>room.props.find(q=>q.kind===kind);
  const a=p(1304),b=p(1306),wheel=p(1308);
  const xy=[a.x,a.y];
  rope(ctx,[[698,311],[a.x-5,325+(1-s.tension)*12],xy],2.3);
  stroke(ctx,[[a.x-5,a.y-5],[a.x-7,a.y+4],[a.x-2,a.y+10],[a.x+4,a.y+7],[a.x+5,a.y-3]],"#afa589",4.8);
  if(b.visible){
    rope(ctx,[[a.x,a.y+2],[a.x+6,324+(1-s.tension)*15],[698,312],[792,311+(1-s.tension)*15],[890,311],[b.x,b.y]],1.55);
    if(s.sling===2)rope(ctx,[[890,345],[885,361],[wheel.x,382]],1.85);
    bight(ctx,b.x,b.y,.85);
  }
  if(s.sling && room.companion && s.tow!==0 && !s.route){
    const load=room.companion;
    rope(ctx,[[a.x+2,a.y+3],[load.x+10,load.feetY-53],[load.x-4,load.feetY-46]],2.2);
  }
  ironWheel(ctx,892,390,s.tension*2);
  timber(ctx,[871,382],[917,382],5.1,"#776956");
  stroke(ctx,[[892,390],[wheel.x,382]],"#b7a482",3.6);rivet(ctx,wheel.x,382);
}
function workingLines(ctx,room,texture) {
  const s=room.breakwater,tow=room.props.find(p=>p.kind===1309);
  timber(ctx,[652,412],[652,362],4.1,texture);
  timber(ctx,[737,405],[741,333],4.2,texture);
  rope(ctx,[[s.sledge-17,s.top-8],[tow.x-2,tow.y+9],[tow.x,tow.y],[740,337]],1.65);
  bight(ctx,tow.x,tow.y,1.0);
  stroke(ctx,[[734,334],[737,338],[744,337],[748,333]],"#c5b18a",2.3);
  timber(ctx,[775,337],[775,329],13,texture);
  rope(ctx,[[775,334],[775,369],[791,396],[790,424+s.bends[1]*.57]],.85);
  stroke(ctx,[[775,328],[771,336],[778,333],[774,339]],"#cfc8a9",2.5);
  if(s.broken){
    ironWheel(ctx,725,354,.3);
    rope(ctx,[[725,354],[751,421],[814,462]],1.6);
    bight(ctx,814,462,1);
  }
}
export function tackle(ctx,room,texture) {
  frame(ctx,texture);stock(ctx,room.breakwater,texture);harness(ctx,room);
  workingLines(ctx,room,texture);cover(ctx,room,texture);
  if(room.breakwater.blocked&&room.passed){
    for(const x of [914,943])timber(ctx,[x,423],[x,393],4,texture);
    rope(ctx,[[914,397],[925,402],[943,397]],1.9);
  }
}
