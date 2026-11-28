import { cast } from "../../../cast/company/puppet.js";
import { oval,stroke } from "../../../cast/company/drawing.js";
import { worker } from "./people.js";
import { beam,coil } from "./material.js";
const ease=n=>{const v=Math.max(0,Math.min(1,n));return v*v*(3-2*v);};
const mix=(a,b,t)=>a+(b-a)*t;
const ground=x=>488-Math.max(0,Math.min(94,x-190))*65/94;
const dresser={name:"dresser",side:-1,size:.81,start:169,home:[166,426],clock:"reach",phase:2};
const carpenter={name:"carpenter",side:1,size:.87,start:250,home:[245,410],clock:"travel",phase:0};
function winding(s){
  const approach=ease(s.coiled/.51),store=ease((s.coiled-.51)/.43);
  const loc=s.ending===2?[151,416]:[121,419];
  return {x:mix(126,loc[0],store),
    y:mix(436,loc[1],store)-5*Math.sin(Math.PI*store),approach,store};
}
function hands(p,a,b){
  const wrist=([x,y])=>[(x-p.x)/(p.facing*p.size)-p.lean,(y-p.y)/p.size-p.dip];
  p.hand=wrist(a);p.far=wrist(b);
}
function placed(s){
  const progress=s.stroke;
  let reach=ease(progress/.26),travel=ease((progress-.26)/.62);
  const land=ease((progress-.87)/.13);
  const route=s.ending||s.passage,failed=s.failed||(!route && progress>.34);
  const end=route===1?87:route===2?149:193;
  const back=failed?ease((progress-.64)/.36):0;
  let x=mix(242,end,travel),y=mix(410,route===1?426:446,travel)-4*Math.sin(Math.PI*reach);
  x=mix(x,210,back);y=mix(y,429,back);reach*=1-back;travel*=1-back;
  const tip=failed && s.lid?s.tip:0;
  return {x,y:y+land*4,reach,travel,land,angle:tip,route};
}
function carrier(s,move,role,t){
  const {x,y,reach,angle,land}=move,{side,size,home}=role;
  const loaded=Boolean(s.offered||s.ending);
  const stride=move[role.clock];
  let foot=mix(role.start,x+side*18,stride);
  const rope=winding(s);
  const windingUp=role===dresser && s.ending;
  if(windingUp)foot=mix(foot,136,rope.approach);
  const p=cast(foot,ground(foot),size,-side);
  const gait=windingUp?rope.approach:stride;
  const walk=Math.sin(gait*Math.PI*6)*3.5;
  p.stance=walk;p.soles=[[-6-walk,-1-Math.max(0,walk)*.57],[5+walk,-1+Math.min(0,walk)*.57]];
  p.lean=1.5+land*2;p.head=loaded?.2:.06*Math.sin(t*.68+role.phase);p.dip=land*4;
  const target=[x+side*13,y+side*13*Math.sin(angle)];
  let palm=home.map((v,i)=>mix(v,target[i],reach));
  if(windingUp)palm=[mix(palm[0],rope.x,rope.approach),mix(palm[1],rope.y,rope.approach)];
  hands(p,palm,[palm[0]+side*4,palm[1]+5]);return p;
}
function timber(ctx,s,p,move){
  const source=p.get(2310),delivered=s.offered||s.ending;
  if(!delivered && !source?.visible)return;
  const x=delivered?move.x:source.x,y=delivered?move.y:source.y;
  ctx.save();ctx.translate(x,y);ctx.rotate(delivered?move.angle:0);
  beam(ctx,[[-14,0],[14,0]],4.5);stroke(ctx,[[-8,0],[-6,-1],[-4,0]],"#c4b497",.8);ctx.restore();
}
export function workers(ctx,s,t,p){
  const move=placed(s);
  for(const role of [dresser,carpenter]){
    const actor=carrier(s,move,role,t);
    worker(ctx,role.name,actor);
    if(role===dresser && s.pin && (s.ending||s.offered))beam(ctx,[[actor.x-3,actor.y-22],[actor.x,actor.y-14]],1.55);
  }
  timber(ctx,s,p,move);
  const rope=winding(s);
  beam(ctx,[[148,408],[151,400]],3);
  if(s.ending!==1 || rope.store<.84)coil(ctx,rope.x,rope.y,s.ending===2 && rope.store>.6);
}
export function returns(ctx,r,s){
  if(!s.ending)return;
  for(const [i,at] of [[4,652],[5,708]]){
    const board=r.props[i],loaded=board.state===2;
    if(s.ending===1)coil(ctx,at-15,loaded?398:400);
    else{
      beam(ctx,[[at-21,399],[at-9,398]],2.9);
      for(const d of [0,2.2,4.4])stroke(ctx,[[at-17+d,397],[at-16+d,399]],"#d5bc91",.75);
    }
    if(loaded && board.visible)stroke(ctx,[[board.x-19,board.y+4],[board.x-12,board.y+4]],"#917a60",1);
  }
  const sample=r.props.find(x=>x.kind===2314);
  if(sample?.visible){
    beam(ctx,[[626,389],[637,394],[647,396]],1.6);
    oval(ctx,626,389,4.1,2.3,s.witness?"#e1bf89":"#b69869");
  }
}
