import { immersed,vessel } from "./vessel.js";
import { meltwaterCradles } from "../../circles/09-treachery/apparatus/cradles.js";
import { inJar,inletX,jarBottom,jarLeft,jarRight,outletX } from "../../circles/06-heresy/waterfolio/surface.js";

const object=(q,id,foot,width,height)=>immersed(q.x(id),q.y(id)+foot,width,height);
const contact=(q,id,foot,width,height)=>[object(q,id,foot,width,height)];
function drowned(q){
  const flow=q.m(6),from=472-q.m(7)*99/(2.45/3),well=472-99*q.m(1);
  return [vessel(0,458,564,from,472,{inlet:.95,rate:-flow,contacts:contact(q,0,11,28,22)}),
    vessel(1,611,723,well,472,{inlet:.06,rate:flow,contacts:[object(q,0,11,28,22),object(q,3,8,26,16)]})];
}
function gauge(q){
  const change=Math.sign(q.m(7)-q.m(4))*q.m(6);
  return [vessel(0,448,532,q.m(4),425,{inlet:.87,rate:-change,contacts:contact(q,0,7,14,11)}),
    vessel(1,555,687,q.m(7),425,{inlet:.07,rate:change,contacts:contact(q,4,7,21,19)})];
}
function pit(q){
  return [vessel(0,433,530,471-108*q.m(1),471,{inlet:.08,rate:q.m(6),contacts:[object(q,4,9,18,14),object(q,2,11,24,20)]})];
}
function casting(q){
  return [4,5].map((id,i)=>vessel(i,q.x(id)-38,q.x(id)+38,q.y(id),405,
    {inlet:.48,contacts:[object(q,0,10,41,20),object(q,1,10,42,20)]}));
}
function lock(q){
  const sign=Math.sign(q.m(5)-q.m(4)),flow=sign*q.m(6);
  const hull=object(q,5,13,64,20);
  return [vessel(0,377,530,q.m(4),422,{inlet:.95,rate:-flow,contacts:[hull,object(q,3,5,17,10)]}),
    vessel(1,551,712,q.m(5),422,{inlet:.03,rate:flow,contacts:[hull,object(q,4,5,17,10)]})];
}
function measuringJar(q){
  return [vessel(0,jarLeft,jarRight,q.y(6),jarBottom,
    {inlet:inJar(inletX),rate:.56*q.m(6),jets:[[inJar(outletX),-q.m(17)]]})];
}
function sill(q){
  const supply=q.m(6),link=q.m(11);
  return [[470,508],[595,671]].map(([a,b],i)=>vessel(i,a,b,q.m(9+i),411,
    {inlet:i?.04:.12,rate:i?link:supply,jets:i?[]:[[.94,-link]],
      contacts:[object(q,0,7,32,18),object(q,1,7,32,18)]}));
}
function bypass(q){
  return [vessel(0,344,395,q.y(14),387,{inlet:.09,rate:q.m(6)})];
}
function inkBath(q){
  const contacts=[object(q,0,37,7,35),object(q,1,37,7,35),object(q,6,4,12,7)];
  return [vessel(0,393,554,365,395,{displaces:true,contacts})];
}
export const workshops=new Map([[0,drowned],[4,gauge],[6,pit],[22,casting],[32,lock],[39,measuringJar],
  [46,sill],[48,bypass],[51,inkBath],[59,meltwaterCradles]]);
