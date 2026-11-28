import { contact,edgeAt } from "./edges.js";

const settling={lint:2.5,flour:1.6,ash:5,frost:3.2,dust:1.8};
const lift={lint:9,flour:15,ash:24,frost:17,dust:7};
const drag={lint:2.8,flour:1.7,ash:1.9,frost:2.4,dust:1.6};
function airborne(p,wind,dt,warm){
  if(p.kind==="rain"){
    p.vx+=(p.vertical?0:(wind-p.vx)*Math.min(.65,dt*.6));
    p.vy=Math.min(215,p.vy+dt*(p.vertical?180:235));
  }else if(p.kind==="cinder"){
    p.heat=Math.max(0,p.heat-dt*.27);
    p.vx+=(wind-p.vx)*Math.min(.65,dt*1.4);
    p.vy+=(34-91*p.heat-warm*.35-p.vy)*Math.min(.65,dt*2.15);
  }else{
    const slip=1-Math.exp(-drag[p.kind]*dt);
    p.vx+=(wind+4*Math.sin(p.age*1.7+p.seed)-p.vx)*slip;
    p.vy+=(lift[p.kind]-warm+3.1*Math.cos(p.age*1.3+p.seed)-p.vy)*slip;
  }
}
function release(p,e,tangent){
  const sign=Math.sign(tangent)||1,end=sign>0?e.b:e.a;
  const spout=e.exit;
  p.x=spout?.x??end[0]+.3*sign;
  p.y=spout?.y??end[1]+.5;
  p.vx=spout?.vx??tangent;p.vy=0;
  p.vertical=Boolean(spout);p.anchor=null;p.skip=e.id;
}
function slideSpeed(p,e,dx,dy,length){
  let speed=0;
  if(e.kind==="gutter")speed=49;
  if(p.kind==="ash" && e.kind==="canvas")speed=Math.sign(dy)*(e.wash*22+Math.max(0,Math.abs(dy)/length-.54)*23);
  if(p.kind==="lint" && e.kind==="wood" && Math.abs(dy)>Math.abs(dx)*.65)speed=Math.sign(dy)*14;
  return speed;
}
function glide(p,e,dt){
  const dx=e.b[0]-e.a[0],dy=e.b[1]-e.a[1],length=Math.hypot(dx,dy)||1;
  const speed=slideSpeed(p,e,dx,dy,length);
  p.u+=speed*dt/length;
  if(p.u<0 || p.u>1){
    const next=speed>0?e.after:e.before;
    if(next){p.anchor=next;p.u=speed>0?0:1;}
    else release(p,e,speed);
    return;
  }
  const at=edgeAt(e,p.u);
  p.x=at.x;p.y=at.y+(p.under ? .7 : -.6);
}
function attached(p,edges,dt){
  const e=edges.byId.get(p.anchor);
  if(!e){
    p.anchor=null;p.vy=9;
    if(p.kind==="bead")p.kind="rain";
    if(p.kind==="coal")p.kind="ash";
    return;
  }
  glide(p,e,dt);
}
function wetLanding(p,e,at,impact){
  if(p.kind==="rain" || p.kind==="cinder")impact(e,at,p);
  const hot=p.kind==="cinder" && p.heat>.09;
  p.kind=hot?"steam":"ring";p.vx*=.1;p.vy=hot?-14:0;
  p.age=0;p.life=hot?.6:.32;p.anchor=null;
}
function landed(p,hit,impact){
  const {edge:e,u}=hit,at=edgeAt(e,u);
  p.x=at.x;p.y=at.y+(hit.under ? .7 : -.6);
  if(e.kind==="water" || e.kind==="vessel"){
    wetLanding(p,e,at,impact);
    return;
  }
  p.anchor=e.id;p.u=u;p.under=hit.under;p.vx=0;p.vy=0;
  if(p.kind==="rain" && e.kind!=="gutter"){p.kind="bead";p.life=p.age+.50;}
  else if(p.kind==="cinder"){p.kind="coal";p.life=p.age+.32+.9*p.heat;}
  else p.life=Math.max(p.life,p.age+(settling[p.kind]??3));
}
export function advance(p,dt,wind,edges,impact,warm){
  p.age+=dt;
  if(p.anchor){attached(p,edges,dt);return;}
  if(p.kind==="ring")return;
  if(p.kind==="steam"){p.y+=p.vy*dt;p.x+=(p.vx+wind*.12)*dt;return;}
  const oldX=p.x,oldY=p.y,vx=p.vx,vy=p.vy;
  airborne(p,wind,dt,warm);
  p.x+=(vx+p.vx)*dt*.5;p.y+=(vy+p.vy)*dt*.5;
  const hit=contact({x:oldX,y:oldY},p,edges.items,p.skip);
  p.skip=null;
  if(hit)landed(p,hit,impact);
}
