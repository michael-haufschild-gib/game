import { immersed,vessel } from "./vessel.js";
import { pinchTip } from "../../circles/03-gluttony/breadrace/sample-geometry.js";

function dish(q,id,slot,fill,options={}){
  const x=q.x(id),bottom=q.y(id)+11;
  return vessel(slot,x-26,x+26,bottom-18*fill,bottom,{label:id,moving:true,...options});
}
function rain(q){
  const offset=q.m(4)-q.x(2);
  const caught=Math.max(0,1-Math.abs(offset)/25);
  return [dish(q,2,0,q.m(1),{rate:q.m(6)*caught,inlet:(offset+26)/52})];
}
function sample(q){
  const x=q.x(10),y=q.y(10);
  const grain=immersed(x+5,pinchTip(y,q.m(8)),q.m(7)?7:0,3);
  return [dish(q,10,0,.7,{contacts:[grain],displaces:true})];
}
function ladle(q){
  const scoop=immersed(q.x(3),q.y(3)+4,21,7);
  return [dish(q,0,0,q.m(1),{inlet:.5,rate:q.m(6)}),dish(q,4,1,q.m(0)),
    dish(q,9,2,.9,{contacts:[scoop],displaces:true})];
}
function trough(q){
  return [vessel(0,339,659,385-23*q.m(1),385,{inlet:.10,rate:q.m(4),
    jets:[[.59,q.m(5)],[.86,-q.m(9)]],contacts:[immersed(q.x(0),q.y(0)+5,17,9),immersed(q.x(4),q.y(4)+6,15,10)]})];
}
function charities(q){
  return [4,5,7].map((m,i)=>dish(q,3+i,i,q.m(m)));
}
export const kitchens=new Map([[14,rain],[15,sample],[16,ladle],[18,trough],[19,charities]]);
