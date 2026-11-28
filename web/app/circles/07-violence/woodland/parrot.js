import { oval,stroke } from "../../../cast/company/drawing.js";
import { paintedParrot } from "./plumage.js";
// Cut sections carry separate pins: the second wing, the neck and the folded
// flight feathers can articulate without stretching the eye or the claws.
const outlines=new Map();
function shape(ctx,d,fill,rim,width=.65){
  let p=outlines.get(d);
  if(!p){p=new Path2D(d);outlines.set(d,p);}
  ctx.fillStyle=fill;ctx.fill(p);
  ctx.strokeStyle=rim;ctx.lineWidth=width;ctx.stroke(p);
}
const wing="M4 -9 Q-3 -14 -10 -8 Q-15 -3 -19 13 Q-13 10 -10 8 L-12 14 Q-6 10 -2 4 Q3 0 4 -9Z";
function feathers(ctx,open,far,wood){
  ctx.save();ctx.translate(-3,-5);ctx.rotate((far?.83:-1.05)*open);
  shape(ctx,wing,far?"#4c5446":wood?"#62715c":"#566658",wood?"#aa9c78":"#899681");
  for(let i=0;i<5;i++){
    const x=-3-i*2.1;
    stroke(ctx,[[x,-8+i*.22],[x-2,0],[x-5,8+i*.77]],i%2?"#434c41":"#9a9e81",.64);
  }
  ctx.restore();
}
function feet(ctx,grip){
  for(const x of [-4,2]){
    stroke(ctx,[[x,-1],[x-1,3],[x-3.8,4],[x-4.6,6-grip]],"#9e8f72",1.22);
    stroke(ctx,[[x-1,3],[x+.9,3.8],[x+1.4,5.7-grip]],"#b19e7c",.97);
  }
}
function neck(ctx,s,t){
  ctx.save();ctx.translate(3,-11);ctx.rotate(s.turn+t*.16);
  shape(ctx,"M-4 4Q-7 0 -3 -6Q0 -10 5 -8Q10 -7 10 -2L8 1Q7 7 1 7Z",s.wood?"#8e9777":"#868e76","#b5af91");
  shape(ctx,"M7 -4Q13 -5 14 -1Q14 2 11 4L11 1L7 1Z","#64594c","#a49a7c");
  ctx.save();ctx.translate(8,.6);ctx.rotate((s.beak??0)*.58);
  shape(ctx,"M-.7-.6 4-1 4 1.3 2.1 2.4 -.4 1.6Z","#766855","#a59a7b");ctx.restore();
  shape(ctx,"M8 -1Q6 3 1 3L0 0Q3 -3 8 -2Z","#bcb49a","#9f9a85",.4);
  oval(ctx,6,-4,1.55,1.45,"#cdc5a3");oval(ctx,6.3,-4,1,1.08,"#201f21");
  oval(ctx,6.7,-4.4,.30,.33,"#e6ddbb");ctx.restore();
}
export function regiment(ctx) {
  for(const n of [0,3,6])stroke(ctx,[[-5+n,-3+n*.37],[-6+n,-.4+n*.37],[-4+n,1.1+n*.37]],"#e1cfa4",.95);
}
export function paintParrot(ctx,s={}){
  if(paintedParrot(ctx,s))return;
  const t=s.shake??0,open=(s.spread??0)+Math.abs(t)*.82;
  ctx.save();ctx.scale(s.size??.77,s.size??.77);feet(ctx,s.grip??.5);
  ctx.rotate(t*.13);
  shape(ctx,"M-6 -5Q-12 -2 -21 11L-25 17L-18 15L-20 18L-12 14L-2 4Z","#515e50","#8c927a");
  feathers(ctx,open,true,s.wood);
  shape(ctx,"M-11 -4Q-11 -13 -3 -15Q6 -17 8 -10Q11 -2 2 2Q-4 5 -11 -4Z",s.wood?"#778066":"#6b7966","#a69f83");
  for(const [x,y] of [[1,-9],[3,-7],[0,-6],[2,-4]])stroke(ctx,[[x-1,y],[x,y+1],[x+1,y]],"#b0ae8f",.65);
  neck(ctx,{...s,turn:s.turn??0},t);feathers(ctx,open,false,s.wood);
  if(s.wood)oval(ctx,-6,-9,1.15,1.05,"#bb9c68");
  ctx.restore();
}
