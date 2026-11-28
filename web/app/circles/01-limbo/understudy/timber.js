import { grain,linear,oval,stroke } from "../../../scenery/kit/material.js";
import { timber } from "../../../scenery/kit/workshop.js";
import { imageStock } from "../../../scenery/plates/image-stock.js";
import { houseURL } from "../../../boot/paths.js";
const plates=imageStock(async name=>{
  const paint=new Image();paint.src=houseURL("assets/props/"+name+".webp");await paint.decode();return paint;
});
let tunnel;

export function face(ctx,d,fill,rim,grainInk){
  const p=new Path2D(d);
  ctx.fillStyle=fill;ctx.fill(p);
  if(grainInk)grain(ctx,p,grainInk);
  ctx.strokeStyle=rim;ctx.lineWidth=.9;ctx.stroke(p);
}
function masonry(ctx){
  const plate=plates.get("seating-undercroft");
  if(plate){ctx.drawImage(plate,824,419,205,75);return;}
  plates.request("seating-undercroft");
  for(let row=0;row<4;row++){
    const y=431+row*14;
    stroke(ctx,[[828,y],[899,y+1],[970,y-1],[1023,y]],"#4b4035",1.2);
    for(let x=835+(row%2)*23;x<1019;x+=43)stroke(ctx,[[x,y],[x-1,y+7],[x+1,y+13]],"#514638",1.1);
  }
}
export function vault(ctx,ink){
  const wall=linear(ctx,[879,418],[893,500],[[0,"#322b26"],[.51,"#6c5c48"],[1,"#39312c"]]);
  face(ctx,"M823 420 1001 423 1026 420 1026 507 823 507Z",wall,"#302925",ink);
  tunnel??=new Path2D("M826 420 1027 420 997 492 859 492Z");
  ctx.save();ctx.clip(tunnel);masonry(ctx);ctx.restore();
  const rim=[[826,423],[859,491],[997,491],[1026,423]];
  stroke(ctx,rim,"#302922",8.2);stroke(ctx,rim,"#ab916d",2.3);
  timber(ctx,[861,429],[992,432],5.2,ink);
  for(let x=868;x<994;x+=17)stroke(ctx,[[x,430],[x+3,434],[x+3,439]],"#a18769",1);
  for(let i=1;i<6;i++){
    stroke(ctx,[[826+i*5.5,423+i*11.3],[831+i*5.5,423+i*11.3]],"#d0af86",2.3);
    stroke(ctx,[[1026-i*4.8,423+i*11.3],[1020-i*4.8,423+i*11.3]],"#baa180",2.3);
  }
}
export function upperSeat(ctx,ink){
  const brush=linear(ctx,[879,388],[890,439],[[0,"#815c43"],[.69,"#654831"],[1,"#3c2e24"]]);
  face(ctx,"M855 389Q881 386 916 390L926 399 921 409 913 410 915 435 909 436 904 412 883 411 880 436 874 436 873 408 858 405Z",brush,"#ab8760",ink);
  stroke(ctx,[[859,395],[885,396],[919,398]],"#e3bc84",1.4);
  stroke(ctx,[[877,435],[881,453],[887,468],[905,468],[913,455],[913,435]],"#292825",5.4);
  stroke(ctx,[[876,435],[880,453],[886,467],[905,467],[912,454],[912,435]],"#b29a78",1.35);
  for(const x of [877,913]){
    oval(ctx,x,435,5.1,3.9,"#443a2c");oval(ctx,x-.4,434.2,4,2.8,"#cda770");
    stroke(ctx,[[x-2,435],[x+2,433.9]],"#33291e",.9);
  }
}
function heel(ctx,x,y,side,up,ink){
  ctx.save();ctx.translate(x,y);ctx.rotate(side*(.09+up*.12));
  face(ctx,"M-4-28 -1-30 4-28 5-13 2-4 -2-1 -5-5Z","#8d7f6c","#b8aa90",ink);
  face(ctx,"M-4-8 2-9 4-4 9-1Q10 2 7 3L1 3-6 1Z","#48382f","#a38668",ink);
  stroke(ctx,[[-4,-5],[3,-5]],"#b5a683",.8);ctx.restore();
}
export function childHeels(ctx,r,ink){
  const s=r.understudy;
  const sway=r.reducedMotion?0:Math.sin(r.time*1.75)*.04;
  const up=s.trueFoot?.9:0;
  heel(ctx,889,393-up*4,1,up+sway,ink);heel(ctx,900,392-up*6,-1,up-sway,ink);
}
