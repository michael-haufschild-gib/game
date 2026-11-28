import { rubbingDistance } from "./packet-outline.js";
import { witnessPickDistance } from "../witness-lantern/fit.js";
import { bar, line, local, oval, point, silhouette, xy } from "../../../scenery/kit/contact-surfaces.js";
import { lampDistance } from "../../../scenery/kit/lamp-outlines.js";
import { jettyPlank,pileBrace } from "../../../scenery/kit/mating.js";
import * as ink from "./outlines.js";

function bollard(p,q){
  return Math.min(ink.clamp.distance(local(p,...q)),bar(q,[p.x,p.y+2],[p.x+1.5,Math.max(p.y+16,408)],7.2));
}
function hull(p,q,a=0){
  const at=local(p,...q,a);
  return Math.min(ink.hull.distance(at),ink.gunwale.distance(at));
}
function mooring(p,to,q,slack){
  return line(q,[xy(p),[p.x+(to[0]-p.x)*.51,(p.y+to[1])/2+slack],to],1.55);
}
function reach(p,all,q,s){
  const b=all[3];
  if(p.id===0)return mooring(p,[b.x+15,b.y-6],q,4+(s.feederDepth??0)*7);
  if(p.id===1)return ink.vane.distance(local(p,...q,((s.targetX??.5)-.5)*1.2));
  if(p.id===2)return Math.min(bollard(p,q),p.state?Infinity:mooring(p,[b.x-35,b.y-4],q,2));
  if(p.id===3)return hull(p,q,p.angle);
  if(p.id<7)return bollard(p,q);
  if(p.id<9)return line(q,[[p.x-6,377],[p.x-6,p.y-19],[p.x+1,p.y-20],[p.x,p.y-2]],2.4);
  return Infinity;
}
function wheel(p,q){
  let best=Math.max(0,Math.abs(Math.hypot(p.x-q[0],p.y-q[1])-23.5)-1.5);
  for(let i=0;i<10;i++){
    const at=local(p,...q,p.angle+i*Math.PI/5);
    best=Math.min(best,bar(at,[0,0],[0,-31],3.2),bar(at,[-5,-28],[7,-32],5.3));
  }
  return best;
}
function ladder(p,q){
  const rails=[-9,9].map(dx=>bar(q,[p.x+dx,289],[p.x+dx,p.y+1],1.4));
  for(let y=p.y-3;y>295;y-=13)rails.push(bar(q,[p.x-9,y],[p.x+9,y],3.6));
  return Math.min(...rails);
}
function mills(p,all,q,s){
  switch(p.id){
    case 0:return ink.vane.distance(local(p,...q,((s.feederDepth??.5)-.5)*.8));
    case 1:return ink.paddle.distance(local(p,...q));
    case 2:case 3:return wheel(p,q);
    case 4:return ladder(p,q);
    case 5:case 6:return bollard(p,q);
    default:return Infinity;
  }
}
function hanging(p,b,q){
  return line(q,Array.from({length:11},(_,i)=>{
    const t=i/10;return [p.x+(b.x-p.x)*t,p.y+(b.y-p.y)*t+8*Math.sin(t*Math.PI)];
  }),1.4);
}
function masks(p,all,q){
  if(p.kind===408)return ink.face.distance(local(p,...q));
  switch(p.id){
    case 0:return oval(local(p,...q),0,0,5.3,4.4);
    case 1:return hanging(p,all[5],q);
    case 2:case 3:return Math.min(bollard(p,q),bar(q,p.id===2?[382,360]:[655,356],xy(p),1.6));
    case 7:case 8:return bollard(p,q);
    case 9:return p.interactive?hull(p,q):Infinity;
    default:return Infinity;
  }
}
function jetty(p,all,q,s){
  switch(p.id){
    case 0:return ink.tray.distance(local(p,...q));
    case 1:return bar(q,...jettyPlank(p),6.8);
    case 2:return bar(q,...pileBrace(p),6.4);
    case 3:return Math.min(ink.boxLid.distance(local(p,...q)),s.complete?bar(local(p,...q),[-21,-12],[11,-29],4):Infinity);
    case 4:case 5:case 6:return bar(q,[p.x,345],[p.x+4,419],10);
    case 7:return bollard(p,q);
    default:return Infinity;
  }
}
function fury(p,all,q,s){
  switch(p.id){
    case 0:return bar(local(p,...q),[0,3],[8,-13],3.4);
    case 1:return oval(local(p,...q),0,0,3.6,3.6);
    case 2:return Math.min(silhouette(local(point(529,349),...q),ink.gate,1-(s.gate??0)*.86,1),bar(q,[531,350],[p.x+1,p.y-2],4));
    case 3:case 4:return Math.min(ink.cork.distance(local(p,...q)),bar(q,[p.x,301],xy(p),1.2));
    case 5:return hull(p,q);
    case 6:return p.interactive?bollard(p,q):Infinity;
    default:return Infinity;
  }
}
function cord(p,all,q,s){
  const [,strop,end,axle,,,knots,raft]=all;
  const arm=[raft.x+53+(s.feederDepth??0)*13,raft.y-23];
  switch(p.id){
    case 0:return mooring(p,xy(raft),q,2+8*(1-(s.feederDepth??0)));
    case 1:return strop.state===2?line(q,[arm,[axle.x-9,axle.y],[axle.x,axle.y+7],[axle.x+10,axle.y-1],[arm[0]+2,arm[1]]],2.1):ink.loop.distance(local(p,...q));
    case 2:return line(q,[[knots.x,knots.y+8],[knots.x-12,knots.y+20],[axle.x-6,axle.y+3],[axle.x-3,axle.y-7],xy(end)],2.3);
    case 3:return oval(local(p,...q),0,0,10,10);
    case 4:case 5:return bollard(p,q);
    case 6:return bar(local(p,...q),[0,3],[0,35],3);
    case 7:return Math.min(ink.boxLid.distance(local(p,...q)),bar(local(p,...q),[-29,13],[31,11],7),bar(q,[p.x,p.y-6],arm,6));
    default:return Infinity;
  }
}
function testimony(p,all,q,s){
  const at=local(p,...q);
  switch(p.id){
    case 0:case 1:return oval(at,0,0,3.5,3.5);
    case 2:return Math.min(ink.hood.distance(at),lampDistance(local(point(p.x,385),...q)));
    case 3:return line(at,[[-8,8],[0,0],[4,2],[3,17]],2.1);
    case 4:return witnessPickDistance(p,all,q,s);
    case 5:return Math.min(bar(q,[p.x,314],[p.x,420],7),bar(q,[p.x,356],[634,353],3.8));
    case 6:return hull(p,q,p.angle);
    case 9:return line(at,[[-5,-3],[-4,2],[2,1],[5,-4]],2.2);
    default:return Infinity;
  }
}
const sites=[reach,mills,masks,jetty,fury,cord,testimony];
const rooms={402:28,409:30,411:31,410:33};
function site(all){return rooms[all[0].kind]??({405:29,415:all[2].kind===422?34:32})[all[1].kind];}
export function wrathDistance(p,props,x,y,s={}) {
  if(p.kind>=900||p.visible===false)return Infinity;
  if(p.kind===423){
    if(s.scene===34 && p.state===2)return witnessPickDistance(p,props,[x,y],s);
    return rubbingDistance(p,props,[x,y],s);
  }
  return sites[(s.scene??site(props))-28]?.(p,props,[x,y],s)??Infinity;
}
