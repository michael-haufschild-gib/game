import { gesture,oval,path,stroke } from "../../../cast/company/drawing.js";
import { drawObject } from "../../../game/drama/objects.js";
import { paintedShoe } from "../../../cast/costume/shoes/paint.js";
const HEAD=new Path2D("M-29 16Q-30 6-25 2L-19-2Q-21-4-22-7Q-25-8-25-12Q-27-15-25-19Q-21-25-16-23Q-10-23-9-17L-7-11-5-8-9-7-9-4-13-3-11 1Q-5 2 0 7L-3 14-11 11-12 16Z");
const PRESS=[[0,0],[.12,0],[.32,1],[.43,.98],[.58,.22],[.7,.57],[.82,0],[1,0]];
const PINS=[[0,0],[.48,0],[.62,1],[.71,1],[.88,0],[1,0]];
export function atTable(beat,fall){
  const load=gesture(beat,PRESS),pins=gesture(beat,PINS);
  const shoe={x:15+load*.7,y:11+load*.65,angle:-.04-load*.085};
  const card=[8.5+load*2.5,-2+load*7];
  const heading=.65+load*.14;
  const nose=[card[0]+.4,card[1]+1.1];
  const dx=13*Math.cos(heading)+10*Math.sin(heading),dy=13*Math.sin(heading)-10*Math.cos(heading);
  const hand=[nose[0]-dx,nose[1]-dy];
  return {shoe,card,hand,far:[5-14*pins,7-14*pins],
    tool:[hand[0]+(6-hand[0])*fall,hand[1]+(11-hand[1])*fall],
    angle:heading+(.71-heading)*fall,pins,load};
}
function card(ctx,p){
  const [x,y]=p.card;
  ctx.beginPath();ctx.moveTo(x-2,y-3);ctx.lineTo(x+4,y-6);ctx.lineTo(x+8,y+5);
  ctx.lineTo(x+1,y+7);ctx.closePath();ctx.fillStyle="#d4bd95";ctx.fill();
  stroke(ctx,[[x+.5,y-1],[x+3,y-2]],"#a59580",.65);
}
function fingers(ctx,a,b,skin){
  stroke(ctx,[a,[a[0]+3,a[1]+4],b],skin,2.7);
  stroke(ctx,[[b[0]-.5,b[1]],[b[0]+2,b[1]+1.2]],skin,1.1);
  stroke(ctx,[[b[0]-1.3,b[1]+1],[b[0]+1,b[1]+2.3]],skin,.8);
}
function heel(ctx,p){
  const shoe={...p.shoe,side:"right",packed:false};paintedShoe(ctx,shoe);
  ctx.save();ctx.translate(shoe.x,shoe.y);ctx.rotate(shoe.angle);
  for(const x of [-10,-8.3,-6.6])stroke(ctx,[[x,-5.7],[x+1.1,-4.6]],"#41454b",.72);
  ctx.restore();
}
export function kitchenHands(ctx,beat,cold,fall){
  const p=atTable(beat,fall);
  if(!cold){
    path(ctx,HEAD,"#50433c","#796757");
    for(let i=0;i<3;i++)stroke(ctx,[[-7,-8+i*.3],[-4+i,-10+i]],"#b3ac95",.6);
    card(ctx,p);heel(ctx,p);fingers(ctx,[-11,2],p.far,"#92715c");
    if(p.pins>.7)oval(ctx,p.far[0]+1,p.far[1]-1,.8,.6,"#d3c5ac");
  }
  ctx.save();ctx.translate(...p.tool);ctx.rotate(p.angle);
  drawObject(ctx,{kind:"spoon",x:8,y:-5});ctx.restore();
  if(!cold)fingers(ctx,[-13,-1],p.hand,"#b58a6e");
}
