import { bar, cutout, line, local, oval, point, quadratic, silhouette, xy } from "../../../scenery/kit/contact-surfaces.js";
import { polygonDistance } from "../../../scenery/kit/shape-distance.js";
import { caseOutline, glassOutline, lidOutline, stockOutline } from "./outlines.js";

export const collar=cutout("M-26-3-22-20-11-26 9-21 17-7 23-2Z");
export const coverGlass=cutout("M-8-22 -7-31 9-33 13-30 12-22Z");
export const wipingRag=cutout("M-18-11 -5-10 6-14 20-11 16 12 1 15-19 11Z");
const find=(props,n)=>props.find(p=>p.kind===n);
const from=(p,q)=>local(p,...q);
const sheave=(p,q)=>oval(from(p,q),0,0,10,10);
function bight(p,q,k=1) {
  const pts=[[0,-3],[4,0],[5,5],[2,8],[-3,7],[-5,3],[-3,-1],[0,-3]];
  return line(from(p,q),pts.map(([x,y])=>[x*k,y*k]),1.7*k);
}
function bench(p,q,k,angle,covered){
  const at=from(point(p.x-1,p.y+19),q);
  return Math.min(silhouette(local(p,...q,angle),glassOutline,k),caseOutline.distance(at),
    covered?collar.distance(at):bar(at,[-23,-4],[-15,-39],7));
}
function practiceSpace(p,q){
  const lift=383-p.y;
  const [x,y]=local(point(134,399),...q,-Math.atan2(lift,54));
  return [134+x,399+y];
}
function practice(p,q) {
  const rot=practiceSpace(p,q);
  return Math.min(line(rot,[[125,397],[131,401],[181,401],[191,397]],2.8),
    line(rot,[[181,398],[186,383],[189,382],[192,385],[188,397]],1.65));
}
function lid(p,q){
  if(p.state===2)return silhouette(local(point(755,422),...q),lidOutline,.99,1);
  return silhouette(local(p,...q,p.state===1?-.2:-1.03),lidOutline,.88,1);
}
function feet(q){
  const sockets=[756,871].map(x=>line(q,[[x-7,420],[x-7,423],[x+5,423],[x+5,420]],2.2));
  return Math.min(...sockets,line(q,[[732,379],[730,394],[741,405],[756,419]],1.45));
}
function stock(p,q,s){
  const at=from(point(p.x-11,p.y+15),q);
  const wood=s.route?Infinity:Math.min(stockOutline.distance(at),coverGlass.distance(at));
  return Math.min(wood,bar(at,[-16,-11],[-16,0],4.2),bar(at,[13,-11],[13,0],4.2),
    line(at,[[-25,-4],[-21,-1],[-10,0],[18,-1],[24,-5]],2.1),line(at,[[10,-15],[15,-36],[18,-33],[19,-21]],1.3));
}
function harness(p,q,all,tension){
  const a=find(all,1304),d=1-tension;
  if(p.kind===1304)return Math.min(line(q,[[698,311],[p.x-5,325+d*12],xy(p)],2.3),
    line(from(p,q),[[-5,-5],[-7,4],[-2,10],[4,7],[5,-3]],4.8));
  return Math.min(bight(p,q,.85),line(q,[[a.x,a.y+2],[a.x+6,324+d*15],[698,312],[792,311+d*15],[890,311],xy(p)],1.55));
}
function net(p,q,s){
  const sag=12+(s.bends?.[1]??0)*.22;
  const pts=[[758,467],[814,467+sag],[870,467],[870,480]];
  quadratic(pts,pts.at(-1),[816,506],[758,480]);
  return Math.min(bight(p,q),polygonDistance(...q,pts),line(q,[[725,354],[751,421],[814,462]],1.6));
}
function dock(p,all,q,s){
  const wheel=find(all,1308),eye=find(all,1305);
  switch(p.kind){
    case 1302:return lid(p,q);
    case 1303:return feet(q);
    case 1304:case 1306:return harness(p,q,all,(wheel.x-872)/43);
    case 1305:return stock(eye,q,s);
    case 1307:return sheave(p,q);
    default:return working(p,all,q,s);
  }
}
function working(p,all,q,s){
  const eye=find(all,1305),wheel=find(all,1308);
  switch(p.kind){
    case 1308:return Math.min(bar(q,[892,390],[wheel.x,382],3.6),oval(q,892,390,10,10),
      find(all,1306).state===2?line(q,[[890,345],[885,361],[wheel.x,382]],1.85):Infinity);
    case 1309:return Math.min(bight(p,q),line(q,[[eye.x-28,eye.y+7],[p.x-2,p.y+9],xy(p),[740,337]],1.65));
    case 1310:return net(p,q,s);
    case 1311:return sheave(p,q);
    case 1313:return Math.min(bar(q,[775,337],[775,329],13),line(q,[[775,334],[775,369],[791,396],[790,424+(s.bends?.[1]??0)*.57]],.85));
    case 1315:return line(q,[[734,334],[737,338],[744,337],[748,333]],2.3);
    default:return Infinity;
  }
}
const onStage=p=>p.kind>=1300&&p.kind<=1316&&p.visible!==false;
export function breakwaterDistance(p,props,x,y,state={}){
  if(!onStage(p))return Infinity;
  const q=[x,y],s=state.breakwater??{};
  switch(p.kind){
    case 1300:{
      const runner=find(props,1316);
      return runner?.visible?bench(p,practiceSpace(runner,q),.7,.06,s.cover):Infinity;
    }
    case 1301:return Math.min(silhouette(local(p,x,y,-.1),glassOutline,.95),bar(q,[p.x-16,p.y+19],[p.x+20,p.y+17],5));
    case 1312:return Math.min(bench(p,q,.7,.06,s.cover),line(from(p,q),[[12,16],[28,14],[34,12]],2.2));
    case 1314:return Math.min(wipingRag.distance(from(p,q)),bar(q,[p.x-32,p.y+19],[p.x+29,p.y+19],5));
    case 1316:return practice(p,q);
    default:return dock(p,props,q,s);
  }
}
