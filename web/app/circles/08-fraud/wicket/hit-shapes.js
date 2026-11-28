import { bar,line,local,oval,point,silhouette,xy } from "../../../scenery/kit/contact-surfaces.js";
import { awning,blank,board,brass,counterParts,offeredScrap,shoe,stamp,step,track,weight } from "./layout.js";
import { callerMark } from "./blocking.js";
const distance=(s,p,q)=>s.distance(local(p,...q));
const tokenDistance=(p,q)=>brass.distance(local(p,...q,p.state===1?-.17:0));
function desk(p,q,s) {
  const at=local(p,...q);
  switch(p.kind){
    case 1400:return step.distance(at);
    case 1401:return blank.distance(local(p,...q,p.state===1?-.13:.06));
    case 1402:return Math.min(bar(q,track(s)[0],track(s)[2],5.2),bar(q,[174,355],xy(p),3.5));
    case 1403:return bar(q,[164,358],[198,357],6);
    case 1404:return tokenDistance(p,q);
    case 1405:return board.distance(local(p,...q,(s.tilt-.5)*.34));
    case 1406:return Math.min(bar(at,[-6,-12],[47,-13],7),bar(at,[-3,0],[43,0],6));
    case 1407:return Math.min(stamp.distance(at),oval(q,792,350,10,10));
    case 1408:return line(at,[[-8,-5],[3,-5],[3,3],[-3,3]],2.7);
    case 1409:return bar(q,[765,330],[792,328],1.9);
    default:return Infinity;
  }
}
function shade(q,s){
  const {canopy}=counterParts(s);
  const at=local(point(193-canopy,305),...q);
  return silhouette(at,awning,canopy/101,1);
}
function scrap(q,s,p){
  if(s.walk)return Infinity;
  const paper=offeredScrap(s.clerk===undefined?p:callerMark(s));
  return silhouette(local(paper,...q,paper.angle),blank,paper.scale);
}
function publicOffice(p,q,s){
  const at=local(p,...q),parts=counterParts(s);
  switch(p.kind){
    case 1410:return distance(weight,p,q);
    case 1411:case 1412:return line(at,[[-5,-3],[-3,3],[3,4],[6,-4]],2.4);
    case 1413:{
      const cord=line(q,[[116,363],[116,303],[182,295],[184,p.y],[187,298],[231,297],[230,359]],1.65);
      if(s.eye===1)return Math.min(cord,shade(q,s));
      return s.eye===2?Math.min(cord,bar(q,[140,parts.front],[248,parts.rear],7.4)):cord;
    }
    case 1414:return Math.min(bar(at,[-14,0],[15,-1],6.6),bar(q,[p.x-9,p.y],[p.x-10,411],3.6),bar(q,[p.x+10,p.y],[p.x+9,411],3.6));
    case 1416:return scrap(q,s,p);
    case 1417:return Math.min(shoe.distance(local(point(p.x-5,p.y),...q,-.08)),shoe.distance(local(point(p.x+7,p.y+4),...q,.11)));
    default:return Infinity;
  }
}
export function wicketDistance(p,props,x,y,state={}){
  if(p.visible===false||p.kind<1400||p.kind>1417)return Infinity;
  const s=state.wicket??{};
  if(p.kind===1402 && s.tilt===undefined)return Infinity;
  return p.kind<1410?desk(p,[x,y],s):publicOffice(p,[x,y],s);
}
