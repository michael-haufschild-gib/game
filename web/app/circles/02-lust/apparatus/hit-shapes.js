import { bar, box, line, local, oval, point, silhouette, xy } from "../../../scenery/kit/contact-surfaces.js";
import { lampDistance } from "../../../scenery/kit/lamp-outlines.js";
import { ballastDistance } from "../../../scenery/kit/ballast-outline.js";
import { canopyFace, clothDistance, curtainFace, ecruFace, flagFace, pinkFace, sailFace } from "./cloth-layout.js";
import { ribbonDistance } from "./ribbons.js";
import * as ink from "./outlines.js";

import { hemDistance } from "./bridal-paper.js";
import { hornDistance } from "./wedding-horns.js";
import { cylinderDistance,leatherDistance } from "./drum-drive.js";
import { lustReach } from "./anchors.js";

const offset=(p,q)=>local(p,...q);
function horn(p,q,angle=0,k=1){
  const pt=local(p,...q,angle);
  return Math.min(silhouette(pt,ink.mouth,k),oval(pt,13*k,0,4.3*k,16*k));
}
const phase=s=>s.reducedMotion?0:(s.time??0);
function flags(p,props,q,s){
  const [vane]=props;
  if(p.id===0)return Math.min(clothDistance(q,flagFace(vane)),bar(q,[vane.x,417],[vane.x,215],5.6));
  if(p.id===1)return ink.rag.distance(offset(p,q));
  if(p.id===2 && p.state===2)return line(offset(p,q),[[-8,0],[0,6],[6,-1],[0,-5],[-3,6]],3);
  if(p.id===3)return ribbonDistance(q,p,44,phase(s)*3.8);
  if(p.id===4)return ribbonDistance(q,p,-45,phase(s)*3.8+.8);
  return Infinity;
}
function cart(p,props,q,s){
  const x=props[2].x+24;
  if(p.id===0){
    const to=local(point(x,392),...q,(s.shadowX??0)*.52);
    return Math.min(clothDistance(to,sailFace(p.y)),bar(to,[0,0],[0,-122],5.5),bar(to,[0,-108],[42,p.y-394],5));
  }
  if(p.id===1)return ballastDistance(offset(p,q),.58);
  if(p.id===2)return Math.min(bar(q,[x-36,397],[x+37,397],9),oval(q,x-25,405,10,10),oval(q,x+25,405,10,10));
  if(p.id===3)return line(q,[[p.x,p.y],[p.x+15,344],[p.x+18,347],[p.x+12,365]],2);
  return Infinity;
}
function whisper(p,props,q,s){
  const depth=s.feederDepth??0,shade=s.seatShadowX??0,t=phase(s);
  const d=offset(p,q);
  switch(p.id){
    case 0:return ink.stopper.distance(d);
    case 1:return Math.min(horn(p,q),line(q,[[613,312],[621,318],[622,p.y],xy(p)],8.6));
    case 2:return p.state===2?ribbonDistance(q,point(p.x,p.y+5),4+31*depth+7*shade,t*6):ink.rag.distance(d);
    case 3:return horn(p,q,Math.PI,.94);
    case 4:return Math.min(horn(p,q,-Math.PI/2,.65),line(q,[xy(p),[p.x,307],[444,315]],8.6));
    case 5:return Math.min(horn(p,q,Math.PI*.61,.64),line(q,[xy(p),[550,339],[552,315]],8.6));
    case 6:return ribbonDistance(q,p,7+depth*32,t*4);
    default:return Infinity;
  }
}
function lovers(p,props,q){
  if(p.id<2)return ballastDistance(offset(p,q),.61);
  if(p.id===2)return Math.min(clothDistance(q,ecruFace(p,props[6])),bar(q,[509,239],xy(p),5));
  if(p.id===3)return lampDistance(offset(p,q));
  if(p.id===4)return line(q,[[p.x+29,283],[p.x+30,312],xy(p)],1.3);
  if(p.id===5)return clothDistance(q,pinkFace(p));
  if(p.id===6)return clothDistance(q,ecruFace(props[2],p));
  if(p.id===8){const x=props[4].x;return Math.max(0,box(q,x-36,280,x+54,366)-7);}
  return Infinity;
}
function lift(p,props,q){
  const pt=offset(p,q);
  switch(p.id){
    case 0:return clothDistance(q,canopyFace(p));
    case 1:return hornDistance(p,props,q);
    case 2:return ink.trunk.distance(pt);
    case 3:return hemDistance(pt);
    case 4:return ink.platform.distance(pt);
    case 5:return bar(q,[p.x-24,p.y+14],[p.x+27,p.y+14],6);
    default:return Infinity;
  }
}
function bellows(p,props,q,s){
  const at=offset(p,q);
  switch(p.id){
    case 0:return ink.rag.distance(at);
    case 1:return ballastDistance(at,.61);
    case 2:return Math.min(ink.flap.distance(at),bar(q,xy(p),[583,349],1.3));
    case 3:return horn(p,q,0,.79);
    case 4:return line(at,[[-5,-4],[1,0],[-2,4],[6,7]],2);
    case 5:return line(q,[[530,368],[544,368],[549,357],[549,313]],8.6);
    case 6:case 7:return Math.min(bar(q,[p.x,291],xy(p),1.5),ribbonDistance(q,p,18+(290-p.y)*.18,phase(s)*4));
    case 8:return silhouette(local(point(481,370),...q),ink.pleat,1,.83+Math.sin((s.feederDepth??0)*Math.PI*2)*.22);
    default:return Infinity;
  }
}
function drum(p,props,q,s){
  const at=offset(p,q);
  if(p.kind===42)return oval(at,0,0,10,10);
  switch(p.id){
    case 0:return ink.stopper.distance(at);
    case 1:return p.state===2?Infinity:ink.rag.distance(at);
    case 2:return ink.score.distance(q);
    case 3:return leatherDistance(q,p,Boolean(s.seatShadowX));
    case 4:return cylinderDistance(q,props[3],Boolean(s.seatShadowX),lustReach(13,p));
    case 5:return clothDistance(q,curtainFace(p,s.complete?58:0));
    case 6:return horn(p,q,-.24,.89);
    case 7:return horn(p,q,.03,.85);
    default:return Infinity;
  }
}
const sites=[flags,cart,whisper,lovers,lift,bellows,drum];
const initials={"33:34":7,"35:0":8,"37:38":9,"0:0":10,"35:42":11,"34:0":12,"37:39":13};
export function lustDistance(p,props,x,y,state={}) {
  if(p.visible===false||p.kind>=900)return Infinity;
  const scene=state.scene??initials[props[0].kind+":"+props[1].kind];
  return sites[scene-7]?.(p,props,[x,y],state)??Infinity;
}
