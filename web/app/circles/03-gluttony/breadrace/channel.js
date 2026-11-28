import { oval,stroke,rivet } from "../../../scenery/kit/material.js";
import { rope,timber } from "../../../scenery/kit/workshop.js";

const START=377,END=663,WIDTH=(END-START)/6;
const bed=x=>312+(x-START)*.218;
function section(race,x){
  const cell=Math.max(0,Math.min(5,(x-START)/WIDTH-.5));
  const i=Math.floor(cell),a=race.sections[i].depth,b=race.sections[Math.min(5,i+1)].depth;
  return a+(b-a)*(cell-i);
}
export function surface(race,x){
  return bed(x)-7.8*section(race,x);
}

function trough(ctx,texture,gate){
  timber(ctx,[388,397],[395,316],6,texture);timber(ctx,[650,415],[643,367],7,texture);
  stroke(ctx,[[START-4,294],[START-4,bed(START)],[END,bed(END)]],"#462f22",11);
  stroke(ctx,[[START-4,293],[START-4,bed(START)-4],[END,bed(END)-4]],"#79705a",8);
  stroke(ctx,[[START,bed(START)],[END,bed(END)]],"#3c3024",2);
  stroke(ctx,[[651,411],[654,418],[680,418],[682,411]],"#624b37",5);
  for(let i=0;i<5;i++)stroke(ctx,[[655+6*i,409],[655+6*i,417]],"#412e23",2);
  const tip=[386,285+7*(1-gate.open)];
  rope(ctx,[[gate.x,gate.y],[626,282],[600,278],[401,278],tip],1);
  rivet(ctx,626,282,3.4);
  stroke(ctx,[[375,287],tip],"#ab8560",3);
}

function water(ctx,race,reduced){
  const edge=[];
  for(let i=0;i<=12;i++){
    const x=START+WIDTH*i/2;
    edge.push([x,surface(race,x)]);
  }
  ctx.beginPath();
  for(const [x,y] of edge)ctx.lineTo(x,y);
  ctx.lineTo(END,bed(END));ctx.lineTo(START,bed(START));ctx.closePath();
  ctx.fillStyle="#788575";ctx.fill();
  for(const [i,{depth,drift}] of race.sections.entries()){
    if(depth<.025)continue;
    const x=START+i*WIDTH,w=WIDTH-12,skate=x+1+w*drift,y=surface(race,skate);
    ctx.globalAlpha=Math.min(1,depth*2);
    stroke(ctx,[[x,surface(race,x)],[x+WIDTH*.5,surface(race,x+WIDTH*.5)],[x+WIDTH,surface(race,x+WIDTH)]],"#b8baa0",.85);
    if(reduced)continue;
    ctx.globalAlpha*=Math.sin(Math.PI*drift);
    stroke(ctx,[[skate,y+2],[skate+9,y+3.9]],"#e1d9ab",1.05);
  }
  ctx.globalAlpha=1;
}

export function husk(ctx,x,y,tilt,scale=1) {
  ctx.save();ctx.translate(x,y);ctx.rotate(tilt);ctx.scale(scale,scale);
  ctx.beginPath();ctx.moveTo(-3.7,0);ctx.quadraticCurveTo(-1.4,-3.6,3.6,-.5);
  ctx.quadraticCurveTo(.6,2.1,-3.7,0);ctx.fillStyle="#d1ac65";ctx.fill();
  stroke(ctx,[[-3.8,.2],[2,-.6],[5.6,-1.6]],"#795630",.65);ctx.restore();
}

function falls(ctx,race){
  const inlet=race.inlet,q=race.discharge;
  if(inlet>.008)stroke(ctx,[[379,283],[379,293],[378,surface(race,378)]],"#afbaae",1.2+3*inlet);
  if(q<.008)return;
  const x=END+7*Math.sqrt(q);
  ctx.beginPath();ctx.moveTo(END,surface(race,END)+1);ctx.quadraticCurveTo(x,381,x+1,410);
  ctx.strokeStyle=`rgba(185,194,168,${Math.min(.94,6*q)})`;ctx.lineWidth=1+4.6*q;ctx.stroke();
  oval(ctx,x+1,411,2+4.8*q,1.5,"#bbb796");
}

export function raceway(ctx,s,texture){
  const r=s.breadrace,lever=s.props[5];
  trough(ctx,texture,{x:lever.x,y:lever.y,open:s.gate});
  if(!r)return;
  ctx.save();water(ctx,r,s.reducedMotion);falls(ctx,r);
  for(const [i,p] of r.husks.entries()){
    if(p<0)continue;
    const x=START+p*(END-START),y=surface(r,x);
    husk(ctx,x,y-1-(i%2)*1.4,.18+Math.sin(p*18+i)*.26,.79+i%3*.12);
  }
  ctx.restore();
}
