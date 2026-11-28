import { limb,oval,stroke } from "../../../cast/company/drawing.js";
import { cast,drawPuppet,inHand } from "../../../cast/company/puppet.js";
import { pencil,towel } from "../../../cast/company/stage-props.js";
import { performer } from "../../../engine/performers.js";
import { shape } from "../../02-lust/promptwalk/hardware.js";
import { dressed } from "./wardrobe.js";
import { speakingPose } from "../acoustics/acting.js";
const dyes={remi:["#495d62","#8b745e"],ilda:["#79554e","#ba934a"],officer:["#813f38","#a88348"]};
const clamp=n=>Math.min(1,Math.max(0,n));
function legs(c,role,p){
  const soles=p.soles??[[-6,0],[5,0]];
  for(const [i,heel] of soles.entries()){
    const hip=[i*4-3,-28+p.dip],knee=[(heel[0]+hip[0])/2+3,(heel[1]+hip[1])/2];
    limb(c,hip,knee,4,2.9,"#514840");limb(c,knee,heel,2.7,1.9,"#4d4740");
    stroke(c,[[heel[0]-1,heel[1]-1],heel,[heel[0]+6,heel[1]]],"#332c29",3);
    if(role==="remi")stroke(c,[[heel[0]+1,heel[1]-2],[heel[0]+4,heel[1]-1.7]],"#8fa2aa",1.6);
  }
}
function arm(c,a,b,skin,cloth){
  const bend=[a[0]+(b[0]-a[0])*.47-3,(a[1]+b[1])/2+7];
  limb(c,a,bend,4.1,3.1,cloth);limb(c,bend,b,3.3,2.1,cloth);
  stroke(c,[[b[0]-1,b[1]-2],[b[0]+1,b[1]+1]],"#c5b195",2);
  oval(c,b[0]+1,b[1],2.3,1.6,skin);stroke(c,[b,[b[0]+5,b[1]-.6]],skin,1.3);
}
function likeness(c,role,p){
  c.save();c.translate(0,-55);c.rotate(p.head);
  if(!dressed(c,role,0,[-10,-19,23,26])){
    oval(c,.2,-7,7.4,9.4,"#ae8e72");oval(c,0,-13,7.6,4.2,dyes[role][1]);
    shape(c,"M5 -10 12 -6 7 -5 5 -3Z","#b09577");
    stroke(c,[[4,-10],[7,-10]],"#4a3a35",1);
  }
  c.restore();
}
function resident(c,role,p){
  const [cloth,trim]=dyes[role];
  performer(c,p.x,p.y,p.size,ctx=>{
    ctx.save();ctx.translate(p.x,p.y);ctx.scale(p.size*p.facing,p.size);
    legs(ctx,role,p);ctx.translate(p.lean,p.dip);
    arm(ctx,[-4,-49],p.far,"#b49579",cloth);
    if(!dressed(ctx,role,1,[-14,-57,30,44])){
      shape(ctx,"M-11 -49 Q-6 -57 4 -54 L10 -50 8 -32 13 -15 -13 -17 -9 -34Z",cloth,trim);
      stroke(ctx,[[4,-51],[2,-31],[4,-19]],trim,1.2);
    }
    likeness(ctx,role,p);arm(ctx,[4,-48],p.hand,"#ba9980",cloth);ctx.restore();
  });
}
function restingHand(role,s){
  if(role==="ada")return [15,-42];
  if(role==="remi"&&s.phase===5)return [13,-64];
  return [22,-49];
}
function seated(person,s){
  return s.phase>=3&&(person.support===30||s.route===1&&person.role!=="ada");
}
function pose(person,s){
  const {role,x,y,vx}=person,child=role==="remi",walking=clamp(Math.abs(vx)/45);
  const look=role==="ada"?Math.sign(868-x):Math.sign((s.phase<4?866:s.people[0].x)-x);
  const p=cast(x,y,child?.75:1.02,walking>.18?person.facing:look||1);
  const arc=x*.158,step=Math.sin(arc)*walking,seat=seated(person,s);
  p.soles=[[-5-step*7,-1-Math.max(0,Math.cos(arc))*walking*3],[5+step*7,-1-Math.max(0,-Math.cos(arc))*walking*3]];
  p.hand=walking>.18?[8+5*step,-35]:restingHand(role,s);
  p.far=[-5-step*4,-32];p.lean=walking*.9+(seat?1.5:0);p.dip=seat?7:0;
  p.head=role==="ilda"&&s.phase===5?.24:-.045;
  return speakingPose(p,role,s.voices);
}
export function people(c,s,from,to){
  for(const person of s.people){
    if(person.x<from-30||person.x>to+30||person.role==="ada"&&(s.handed||!s.started))continue;
    const p=pose(person,s);
    if(person.role==="ada"){drawPuppet(c,"ada",p);inHand(c,p,towel);}
    else{
      resident(c,person.role,p);
      if(person.role==="ilda"&&s.phase===5)inHand(c,p,pencil);
    }
  }
}
export function overseer(c,s){
  const p=cast(866,361,.92,-1);
  p.dip=7;p.hand=s.phase===5?[20,-32]:[18,-43];p.far=[9,-34];p.head=.13;
  speakingPose(p,"officer",s.voices);
  resident(c,"officer",p);inHand(c,p,pencil);
}
