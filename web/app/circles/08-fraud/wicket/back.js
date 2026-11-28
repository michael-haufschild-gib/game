import { rivet,rubbedEdge,stroke } from "../../../scenery/kit/material.js";
import { ironWheel,timber } from "../../../scenery/kit/workshop.js";
import { seated } from "./actors.js";
import { blank,stamp } from "./layout.js";
import { cut,oldShoes,pane,rails,salt,tally } from "./wood.js";
function face(ctx,d,texture){
  pane(ctx,747,282,119,81);
  for(const x of [744,868])timber(ctx,[x,424],[x,278],7.2,texture);
  rails(ctx,747,281,121,82,texture);
  for(const y of [308,324,341])timber(ctx,[750,y],[865,y-.3],12,texture);
  stroke(ctx,[[751,330],[779,331],[800,330],[820,332],[865,329]],"#6d5b4a",1.5);
  salt(ctx,{x:772,y:329});salt(ctx,{x:784,y:329});
  const cover=24*(1-d.drawer);
  if(cover>0)timber(ctx,[772,332],[772+cover,330],3.4,texture);
}
function spindle(ctx,d,texture){
  // The board is seen edge-on from the filing side. Its wire goes to the
  // receipt shoe and passes the square reading catch without touching it.
  const x=824,y=295;
  stroke(ctx,[[792,350],[806,344],[811,309],[x,y]],"#a08760",1.7);
  ctx.save();ctx.translate(x,y);ctx.rotate((d.tilt-.5)*-.34);
  timber(ctx,[-15,0],[15,-1],6,texture);
  stroke(ctx,[[-14,-3],[9,-3],[14,-4]],d.tilt>.62?"#829361":"#8f7a5f",2.4);
  rivet(ctx,0,1,2);ctx.restore();
}
function shelf(ctx,d,p,texture){
  const x=p.x;
  timber(ctx,[738,396],[878,395],6.8,texture);
  for(const dx of [0,42])timber(ctx,[x+dx,394],[x+dx+1,380],3.8,texture);
  timber(ctx,[x-6,380],[x+47,379],7,texture);
  timber(ctx,[x-3,392],[x+43,392],6,texture);
  if(d.paper===2 && d.drawer>.11){
    cut(ctx,blank,[x+19,382,.10],["#918772","#bbab8a"],texture);
    stroke(ctx,[[x+11,379],[x+18,380],[x+23,378]],"#bdb490",1.2);
  }
  rivet(ctx,x,392,3.2);
}
export function back(ctx,r,e,texture){
  const d=r.wicket,token=e(1404),drawer=e(1406),shoe=e(1407),latch=e(1408);
  seated(ctx,"clerk",[890,420,-1,1.02],{x:873,y:371});
  face(ctx,d,texture);spindle(ctx,d,texture);oldShoes(ctx,896,410,texture);shelf(ctx,d,drawer,texture);
  ironWheel(ctx,792,350,1-d.drawer);
  cut(ctx,stamp,[shoe.x,shoe.y],["#947954","#c6ad7f"],texture);
  stroke(ctx,[[shoe.x,shoe.y+3],[766,367],[drawer.x,drawer.y-3]],"#a49275",2.2);
  stroke(ctx,[[latch.x-8,latch.y-5],[latch.x+3,latch.y-5],[latch.x+3,latch.y+3],[latch.x-3,latch.y+3]],
    rubbedEdge(r,latch),2.7);
  if(d.tally===3)stroke(ctx,[[789,355],[792,353],[795,352]],"#c9b174",1.8);
  if(token.visible)tally(ctx,token,texture);
}
