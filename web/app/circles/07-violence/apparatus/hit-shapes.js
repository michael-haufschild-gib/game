import { bar, box, line, local, oval, quadratic, silhouette, xy } from "../../../scenery/kit/contact-surfaces.js";
import { polygonDistance } from "../../../scenery/kit/shape-distance.js";
import { lampDistance } from "../../../scenery/kit/lamp-outlines.js";
import { ballastDistance } from "../../../scenery/kit/ballast-outline.js";
import { doorProp,traversePost } from "../../../scenery/kit/mating.js";
import * as ink from "./outlines.js";
import { castDistance } from "../plaster-hands/contact.js";
import { branchDistance } from "../plaster-hands/arms.js";
import { lampOffset } from "../plaster-hands/registration.js";

const socket=(p,q)=>ink.socket.distance(local(p,...q));
const handle=(p,q)=>ink.clew.distance(local(p,...q));
const weight=(p,q,k)=>ballastDistance(local(p,...q),k);
const lamp=(p,q)=>lampDistance(local(p,...q).map(v=>v/.75))*.75;
const disc=(p,q)=>oval(local(p,...q),0,0,10,10);
function curtain(p,q,width,angle=0){
  const d=local(p,...q,angle);
  return Math.min(silhouette(d,ink.curtainPanel,width/100,1),silhouette(d,ink.curtainHem,width/100,1));
}
function counter(p,q,top,at){
  return Math.min(handle(p,q),line(q,[[p.x,p.y-6],[top[0]-6,top[1]],[top[0],top[1]-7],at],1.85),oval(q,...top,10,10));
}
function channel(p,all,q){
  const [sling,,,beam]=all,at=local(p,...q,beam.angle);
  switch(p.id){
    case 0:return Math.min(ink.collar.distance(at),line(at,[[-8,2],[0,-10],[8,1]],1.45),bar(q,[sling.x-4,279],[sling.x,sling.y-11],1.8));
    case 1:{
      const aft=[beam.x+49*Math.cos(beam.angle),beam.y+49*Math.sin(beam.angle)];
      return Math.min(handle(p,q),line(q,[aft,[(aft[0]+p.x)/2,(aft[1]+p.y)/2+8],xy(p)],1.7));
    }
    case 2:return counter(p,q,[309,281],[sling.x,272]);
    case 3:return ink.plank.distance(at);
    case 4:case 5:return Math.min(socket(p,q),bar(q,[p.x,p.y+2],[p.x+2,413],6.5));
    default:return Infinity;
  }
}
function branches(p,all,q){
  switch(p.id){
    case 0:return Math.min(ink.trunk.distance(local(p,...q)),...all.slice(6,9).map(h=>branchDistance(p,h,q)),bar(q,[p.x+15,351],[p.x-72,351],4.8));
    case 1:return Math.min(weight(p,q,.53),bar(q,[p.x,351],[p.x,p.y-4],1.45));
    case 2:return lamp(p,[q[0]-lampOffset[0],q[1]-lampOffset[1]]);
    case 3:return Math.min(handle(p,q),line(q,[xy(p),[p.x,309],[662,301],[662,276]],1.55));
    case 4:case 5:return socket(p,q);
    case 6:case 7:case 8:return castDistance(p,...q);
    default:return Infinity;
  }
}
function panel(p,q,s){
  const tip=[p.x-5,p.y+7],pts=[[387,292],[453,263],xy(p),tip];
  quadratic(pts,tip,[478,291+(s.shadowX??0)*10],[453,273]);
  pts.push([389,302]);
  return polygonDistance(...q,pts);
}
function ash(p,all,q,s){
  const roof=all[5];
  switch(p.id){
    case 0:return Math.min(handle(p,q),panel(roof,q,s),line(q,[[p.x,p.y-5],[399,282],[450,265],xy(roof)],1.6));
    case 1:return handle(p,q);
    case 2:return Math.min(handle(p,q),line(q,[[roof.x,roof.y+2],[p.x-7,p.y+1],[p.x+5,p.y-1]],6.2));
    case 3:return disc(p,q);
    case 4:return oval(q,p.x,391,16.8,3.1);
    case 5:return panel(p,q,s);
    default:return Infinity;
  }
}
function model(p,all,q){
  switch(p.id){
    case 0:return weight(p,q,.66);
    case 1:return lamp(p,q);
    case 2:return Math.min(handle(p,q),line(q,[[486,395],xy(p),[574,395],[583,337]],1.6));
    case 3:return ink.frame.distance(local(p,...q));
    case 4:case 5:return socket(p,q);
    case 6:return Math.min(box(q,p.x-16,265,p.x+18,p.y),line(q,[[p.x+16,p.y],[575,265],[582,266],[583,337]],1.05));
    default:return Infinity;
  }
}
function sill(p,all,q,s){
  const door=all[8],angle=Math.max(-.15,Math.min(.15,((s.shadowX??0)-(s.targetX??0))*.12));
  switch(p.id){
    case 0:case 1:return ink.shoeOutline.distance(local(p,...q));
    case 2:return Math.min(handle(p,q),ink.spout.distance(q),bar(q,[340,344],[343,p.y],2.7));
    case 3:return handle(p,q);
    case 4:return Math.min(counter(p,q,[676,235],[door.x+35,door.y-44]),curtain(door,q,129,angle));
    case 5:return bar(q,[568,410],[607,411],6);
    case 6:case 7:return socket(p,q);
    case 8:return curtain(p,q,129,angle);
    default:return Infinity;
  }
}
function traverse(p,all,q,s){
  const door=all[10],at=local(p,...q);
  if(p.kind===606)return socket(p,q);
  switch(p.id){
    case 0:return bar(q,...traversePost(p),7);
    case 1:return weight(p,q,.57);
    case 2:return Math.min(handle(p,q),line(q,[[449,door.y-11],[449,245],[584,244],xy(p)],1.6),curtain(door,q,59));
    case 3:return Math.min(ink.carriage.distance(at),oval(at,-13,-9,10,10),oval(at,13,-9,10,10));
    case 4:return Math.min(handle(p,q),line(q,[xy(p),[665,p.y+3],[635,347+(s.targetX??0)*15]],3.3));
    case 5:return oval(at,0,0,3.6,3.6);
    case 8:return Math.min(socket(p,q),oval(at,0,-8,10,10));
    case 10:return curtain(p,q,59);
    default:return Infinity;
  }
}
function door(p,all,q){
  const at=local(p,...q);
  if(p.id===0)return handle(p,q);
  if(p.id===1)return weight(p,q,.66);
  if(p.id===2)return Math.min(counter(p,q,[517,232],[568,all[12].y-45]),curtain(all[12],q,77));
  if(p.id===3)return bar(q,...doorProp(p),6.8);
  if(p.kind===626)return ink.board.distance(local(p,...q,p.state===1?-.11:0));
  if(p.kind===606)return socket(p,q);
  if(p.kind===604)return Math.min(bar(at,[-19,8],[18,7],5.6),bar(q,[p.x-9,p.y+10],[p.x-13,419],5));
  if(p.id===12)return curtain(p,q,77);
  if(p.id===13)return bar(q,[348,278],xy(p),7.7);
  return Infinity;
}
const sites=[channel,branches,ash,model,sill,traverse,door];
const sceneOf={600:42,605:43,610:44,607:45,617:46,619:47,624:48};
export function violenceDistance(p,props,x,y,s={}){
  if(p.kind>=900||p.visible===false)return Infinity;
  return sites[(s.scene??sceneOf[props[0].kind])-42]?.(p,props,[x,y],s)??Infinity;
}
