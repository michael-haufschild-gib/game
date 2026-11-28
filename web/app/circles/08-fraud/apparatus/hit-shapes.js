import { bar, line, local, oval, point, silhouette, xy } from "../../../scenery/kit/contact-surfaces.js";
import { polygonDistance } from "../../../scenery/kit/shape-distance.js";
import { lampDistance } from "../../../scenery/kit/lamp-outlines.js";
import * as ink from "./outlines.js";
import { paperDistance } from "../forged-ink/geometry.js";

const leaf=(q,k)=>silhouette(q,ink.leaf,k);
const lamp=(q,k)=>k*lampDistance(q.map(v=>v/k));
const handle=q=>line(q,[[-6,4],[-1,-2],[7,-5]],5.1);
const knob=q=>ink.knob.distance(q);
const shown=(p,s)=>p.interactive||s.complete;
function windowGlass(p,all,q,s){
  const at=local(p,...q);
  switch(p.id){
    case 0:return leaf(at,.82);
    case 1:return lamp(at,.69);
    case 2:return Math.min(handle(at),s.complete?leaf(local(point(624,345),...q),1.1):Infinity);
    case 3:case 4:case 5:return ink.windowFrame.distance(at);
    case 6:case 7:case 8:return leaf(at,.62);
    default:return Infinity;
  }
}
function repair(p,all,q,s){
  const at=local(p,...q),shift=s.complete?13:p.interactive?5:0;
  switch(p.id){
    case 0:return Math.min(ink.roller.distance(at),line(at,[[0,-13],[6,-17],[16,-10],[19,-1]],2.2),oval(at,19,1,3,6));
    case 1:case 2:return leaf(at,.84);
    case 3:return Math.min(line(at,[[-15,3],[5,0],[13,-2]],1.6),bar(at,[-13,4],[-4,1],4.4));
    case 4:return ink.slug.distance([at[0]+shift,at[1]+shift]);
    case 5:return knob(at);
    case 6:case 7:return ink.slug.distance(at);
    default:return Infinity;
  }
}
function inkBath(p,all,q,s){
  const at=local(p,...q);
  switch(p.id){
    case 0:case 1:return ink.wick.distance(local(p,...q,p.angle));
    case 2:case 3:case 6:return paperDistance(p,all,q,s);
    case 4:return knob(at);
    default:return Infinity;
  }
}
function accordion(p,all,q,s){
  const at=local(p,...q),low=p.id;
  if(low<3){
    const a=low?xy(all[low-1]):[425,369],b=xy(p);if(low===2)b[1]-=15;
    return Math.min(handle(at),polygonDistance(...q,foldCorners(a,b)));
  }
  if(low<6)return Math.min(ink.bob.distance(at),bar(q,[p.x,281],[p.x,p.y-7],1.25));
  if(low===6)return bar(q,[646,398],xy(p),6);
  if(low<10)return oval(at,0,0,4.8,3.394);
  if(low===10&&s.complete)return polygonDistance(...q,foldCorners([421,393],[641,393]));
  return Infinity;
}
export function foldCorners(a,b){
  return [[a[0],a[1]-13],[b[0]+1,b[1]-14],[b[0],b[1]+12],[a[0]-1,a[1]+14]];
}
function forger(p,all,q,s){
  const at=local(p,...q);
  if(p.kind===708)return oval(at,0,4,10,3);
  switch(p.id){
    case 0:return ink.glass.distance(local(p,...q,p.angle));
    case 1:return leaf(at,.78);
    case 2:return leaf(at,.83);
    case 3:return Math.min(handle(at),bar(q,[all[0].x+12,all[0].y+4],xy(p),2.4));
    case 4:return shown(p,s)?bar(at,[-8,2],[8,2],5.2):Infinity;
    case 8:case 9:return knob(at);
    case 10:return lamp([at[0]+15*.63,at[1]-15*.63],.63);
    default:return Infinity;
  }
}
function screw(p,q){
  const tip=296+32*(p.y-328)/77;
  return Math.min(bar(q,[500,236],[501,tip],7.4),bar(q,[408,tip],[596,tip],9.5),oval(q,501,257,10,10),
    line(q,[[503,253],[631,250],[p.x,p.y-5]],1.85),handle(local(p,...q)));
}
function debt(p,all,q,s){
  const at=local(p,...q);
  if(p.kind===708)return knob(at);
  switch(p.id){
    case 0:return ink.shim.distance(at);
    case 1:case 3:return handle(at);
    case 2:return leaf(at,.72);
    case 4:return screw(p,q);
    case 5:return shown(p,s)?Math.min(leaf(at,.65),leaf([at[0]+6,at[1]-2],.63)):Infinity;
    case 9:case 10:return Math.min(bar(at,[-38,0],[38,0],9.6),leaf([at[0],at[1]+5],.67),bar(q,[p.x-42,378],[p.x+40,378],7.4));
    default:return Infinity;
  }
}
function author(p,all,q,s){
  const at=local(p,...q);
  if(p.kind===729)return ink.proofBoardShape.distance(at);
  if(p.kind===708)return knob(at);
  switch(p.id){
    case 0:case 1:return ink.scrapFaces[p.id].distance(at);
    case 2:return Math.min(ink.scrapFaces[2].distance(at),p.state===2&&s.seatShadowX>.45?leaf([at[0]+5,at[1]-4],.80):Infinity);
    case 3:return lamp(at,.65);
    case 4:return handle(at);
    case 5:return bar(at,[-10,5],[8,-6],4);
    case 9:return leaf([at[0],at[1]-24],1.05);
    default:return Infinity;
  }
}
const sites=[windowGlass,repair,inkBath,accordion,forger,debt,author];
const sceneOf={700:49,705:50,709:51,712:52,716:53,720:54,726:55};
export function fraudDistance(p,props,x,y,s={}){
  if(p.kind>=900||p.visible===false)return Infinity;
  return sites[(s.scene??sceneOf[props[0].kind])-49]?.(p,props,[x,y],s)??Infinity;
}
