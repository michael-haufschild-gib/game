import { oval, stroke } from "../../cast/company/drawing.js";
const BRASS="#bba17a",ASH="#856e53",DARK="#443b36",WOOL="#777a71";
export function timber(ctx,route,width=6){
  stroke(ctx,route,DARK,width+2);
  stroke(ctx,route.map(([x,y])=>[x,y-.8]),ASH,width);
  stroke(ctx,route.map(([x,y])=>[x,y-width*.34]),"#b39b79",.9);
}
function brass(ctx,x,y,dx=0){
  stroke(ctx,[[x-3,y-4],[x+dx-3,y+4]],"#c5ad7f",1.25);
  stroke(ctx,[[x+1,y-4],[x+dx+1,y+4]],"#5b4d40",1.3);
}
function horn(ctx,blue,rake){
  const rim=blue?13:20;
  const face=blue?"#64737a":"#a98e6a";
  ctx.beginPath();ctx.moveTo(-19,4);ctx.quadraticCurveTo(-3,-1,0,-rim*.8);
  ctx.lineTo(3,rim*.8);ctx.quadraticCurveTo(-9,4,-18,8);ctx.closePath();
  ctx.fillStyle=face;ctx.fill();ctx.strokeStyle=BRASS;ctx.lineWidth=1.2;ctx.stroke();
  oval(ctx,2,0,5.8,rim*.83,DARK);oval(ctx,2+rake.pressure*6,0,3.8,rim*.73,"#b59c7e");
  stroke(ctx,[[3,-rim*.6],[5+rake.pressure*8,0],[3,rim*.6]],"#e1cba8",1.05);
  stroke(ctx,[[9,0],[14,10],[20,14]],BRASS,1.1);
  ctx.fillStyle="#4f4840";ctx.fillRect(-21,15,50,12);
  stroke(ctx,[[-21,28],[28,28]],"#a69271",1.3);
  for(const [time,power,echo] of rake.strokes){
    const x=-19+Math.min(46,time*43);
    const h=3.5+Math.sqrt(power)*8;
    stroke(ctx,[[x-1,echo?17:25],[x,echo?17+h:25-h],[x+1.3,echo?18:24]],"#dcc8a4",1.15);
  }
}
function socket(ctx,kind){
  oval(ctx,0,0,7.8,6.2,BRASS);oval(ctx,0,0,5.3,4.1,DARK);
  if([1004,1008,1020].includes(kind))stroke(ctx,[[-7,4],[-3,8],[3,7]],"#84949a",2.5);
  else stroke(ctx,[[-7,4],[-4,8],[3,8]],"#ad8766",2.2);
}
function mallet(ctx,wool){
  stroke(ctx,[[-10,6],[4,-4],[9,-6]],"#a08868",3);
  oval(ctx,7,-5,5,4.5,wool?"#9b9784":"#b09770");
}
function cap(ctx,pad){
  if(pad){
    ctx.fillStyle="#5d6464";ctx.fillRect(-12,-8,23,14);
    stroke(ctx,[[-12,5],[-7,8],[3,6],[12,8]],"#aaa594",1.4);
  }else{
    oval(ctx,0,0,7.2,5.7,WOOL);
    for(const x of [-3,0,3])stroke(ctx,[[x-1,-4],[x+2,4]],"#b1aa97",1);
  }
}
function key(ctx,high){
  timber(ctx,[[-12,5],[-4,3],[5,3],[11,-3]],2.6);
  stroke(ctx,[[-8,2],[-2,-3],[10,high?-7:-11]],high?"#b99375":"#9aada8",2.2);
  oval(ctx,11,high?-7:-11,2.8,2,BRASS);
}
function slide(ctx){
  timber(ctx,[[-10,3],[11,3]],5.2);
  stroke(ctx,[[0,-2],[0,-12]],"#c1aa84",2.7);oval(ctx,0,-13,5.2,3.7,ASH);
}
function spring(ctx){
  const line=[];
  for(let i=0;i<=18;i++)line.push([-11+i*1.15,Math.sin(i*1.15)*4.3]);
  stroke(ctx,line,"#c3ab7e",1.5);
}
function joint(ctx){
  timber(ctx,[[-10,7],[-10,-1],[0,-7],[10,-5]],6);
  brass(ctx,4,-6);
}
function batten(ctx){
  timber(ctx,[[-14,3],[14,-2]],4);
  for(const x of [-6,1,8])oval(ctx,x,0,1,1.5,DARK);
}
function pickup(ctx){oval(ctx,0,0,10,6,"#a5916c");oval(ctx,1,-1,5,3,DARK);}
const SHAPES=[
  ctx=>mallet(ctx,true), (ctx,c)=>horn(ctx,true,c.rakes[0]), (ctx,c)=>horn(ctx,false,c.rakes[1]),
  ctx=>cap(ctx,false), null, null, joint, null, null, ctx=>key(ctx,true), ctx=>key(ctx,false),
  slide, pickup, ctx=>cap(ctx,true), null, batten, spring, joint, joint, null, null,
  ctx=>mallet(ctx,false), ctx=>mallet(ctx,true),
];
export function paintFitting(ctx,p,c) {
  ctx.save();ctx.translate(p.x,p.y);
  const shape=SHAPES[p.kind-1000];
  if(shape)shape(ctx,c);
  else socket(ctx,p.kind);
  ctx.restore();
}
