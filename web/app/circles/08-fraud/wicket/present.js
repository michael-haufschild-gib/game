import { oval,rivet,rubbedEdge,stroke } from "../../../scenery/kit/material.js";
import { ironWheel,rope,timber } from "../../../scenery/kit/workshop.js";
import { caller,clerk,seated } from "./actors.js";
import { awning,counterParts,weight } from "./layout.js";
import { cut,oldShoes,pane,rails } from "./wood.js";
function cloth(ctx,s,texture){
  const {canopy}=counterParts(s);
  ctx.save();ctx.translate(193-canopy,305);ctx.scale(canopy/101,1);
  cut(ctx,awning,[0,0],["#756956","#bbaa89"],texture);
  for(const x of [17,38,57,78,94])stroke(ctx,[[x,-4],[x-1,2],[x-2,7]],"#c4b397",1);
  ctx.restore();
  const edge=196-canopy;
  timber(ctx,[195,318],[edge,310],3.8,texture);
}
function desk(ctx,s,texture){
  const {front,rear,shutter}=counterParts(s);
  pane(ctx,189,280,69,63);rails(ctx,187,279,73,67,texture);
  for(const x of [187,260])timber(ctx,[x,420],[x,278],6.4,texture);
  timber(ctx,[187,shutter],[260,shutter-2],8,texture);
  timber(ctx,[140,front],[248,rear],7.4,texture);
  timber(ctx,[248,rear],[249,rear+22],4.6,texture);
  rivet(ctx,200,(front+rear)/2-2,2.8);cloth(ctx,s,texture);
}
function seat(ctx,p,texture){
  timber(ctx,[p.x-14,p.y],[p.x+15,p.y-1],6.6,texture);
  for(const dx of [-9,10]){
    timber(ctx,[p.x+dx,p.y+1],[p.x+dx-1,411],3.6,texture);
    oval(ctx,p.x+dx-1,411,3.7,3.7,"#8b7b61");
  }
}
function power(ctx,r,e,texture){
  const h=e(1413),w=e(1410),s=r.wicket;
  rope(ctx,[[116,363],[116,303],[182,295],[184,h.y],[187,298],[231,297],[230,359]],1.65);
  for(const [x,y] of [[116,305],[183,296],[230,299]])ironWheel(ctx,x,y,s.haul);
  for(const eye of [e(1411),e(1412)])stroke(ctx,[[eye.x-5,eye.y-3],[eye.x-3,eye.y+3],[eye.x+3,eye.y+4],[eye.x+6,eye.y-4]],"#c6ad82",2.4);
  cut(ctx,weight,[w.x,w.y],["#665244",rubbedEdge(r,w)],texture);
  stroke(ctx,[[h.x-6,h.y+3],[h.x-1,h.y-3],[h.x+6,h.y-4]],rubbedEdge(r,h),4.2);
}
export function present(ctx,r,e,texture){
  const s=r.wicket;
  if(r.ride?.type===6){
    const a=r.ride.left-r.origin,b=r.ride.right-r.origin,y=r.ride.y0;
    timber(ctx,[a,y+4],[b,y+4],8,texture);
    for(const x of [a+5,b-7]){
      timber(ctx,[x,y+5],[x+1,y+28],5,texture);
      timber(ctx,[x-1,y+18],[x+12,y+5],3.7,texture);
    }
  }
  desk(ctx,s,texture);timber(ctx,[79,414],[246,414],5.8,texture);
  for(const x of [105,220])stroke(ctx,[[x-6,412],[x-3,409],[x+5,410]],"#c5b499",1.2);
  seat(ctx,e(1414),texture);power(ctx,r,e,texture);clerk(ctx,r);caller(ctx,r,texture);
  oldShoes(ctx,272,408,texture);
  if(!s.passed&&s.route===0&&r.passed){
    timber(ctx,[802,424],[802,394],3.5,texture);timber(ctx,[824,424],[824,394],3.5,texture);
    rope(ctx,[[802,396],[813,399],[824,395]],1.55);
  }
}
export function square(ctx,r,e,texture){
  const s=r.wicket;
  if(!s.route)return;
  desk(ctx,s,texture);
  seat(ctx,{x:s.route===1?174:244,y:398},texture);
  const p=e(1417);oldShoes(ctx,p.x,p.y,texture);
  const outside=s.route===1;
  const x=outside?140:213;
  seated(ctx,"usher",[x,420,1,.89],{x:x+12,y:391});
}
