import { berth,canPass,differentLevels,railQueue,SPACE,waitOn,walkable } from "./footholds.js";

const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
const CROSS=22;

function route(j,guide,goal,side){
  const m=j.trail.x,delta=j.trail.target-m;
  const passing=Math.sign(delta)===side && (j.trail.target-guide)*side>3;
  const reaches=Math.abs(j.trail.target-goal)<SPACE && Math.abs(delta)<122;
  return {m,cross:(goal-m)*side<0,passing,approach:reaches?j.trail.target:m,
    sameStop:!passing && (Math.abs(m-goal)<SPACE || reaches)};
}
function singleFile(j,guide,goal,mark,side,dx){
  if(mark.exact && Math.abs(goal-j.trail.x)<SPACE+10)return goal;
  if(dx>172 || Math.abs(j.wasm.guide_get(1)-j.trail.feet)>98)return goal;
  const rail=mark.exact?null:railQueue(j,guide,goal,side);
  if(rail!==null)return rail;
  if(differentLevels(j,guide,dx))return goal;
  const mode=j.wasm.guide_get(4);
  return mode>=3 && mode<=7?goal:null;
}

export class Tread {
  constructor(saved){
    this.feet=[0,0];this.side=0;
    if(!Array.isArray(saved) || saved.length!==3 || !saved.slice(0,2).every(n=>Number.isFinite(n)&&n>=0&&n<=CROSS))return;
    if(![-1,1].includes(saved[2]))return;
    this.feet=saved.slice(0,2);this.side=saved[2];
  }
  edge(goal,dt) {
    const feet=this.feet,order=goal?[1,0]:[0,1];
    let travel=dt*119;
    for(const i of order){
      const dx=goal-feet[i],reach=Math.min(Math.abs(dx),travel);
      feet[i]+=Math.sign(dx)*reach;travel-=reach;
    }
  }
  picture(){return this.feet.slice();}
  save(){return [...this.feet,this.side];}
  beside(j,guide) {
    const dx=guide-j.trail.x;
    if(Math.abs(dx)>6 || !this.side)this.side=Math.sign(dx)||-j.trail.facing;
    return this.side;
  }
  ride(j,guide,d,side,dt) {
    const target=berth(j,d,side),m=j.trail.x;
    const dx=Math.abs(guide-m),towards=(j.trail.target-guide)*side>2;
    const crossing=(target.x-m)*side<0 || towards;
    const close=dx<80 && crossing || dx<38 && this.feet.some(Boolean);
    const abreast=Math.abs(target.x-m)<30 && dx<80;
    this.edge(close||abreast?CROSS:0,dt);
    return target;
  }
  plan(j,guide,mark,side,dt){
    const goal=clamp(mark.x,42,j.trail.gate),dx=Math.abs(guide-j.trail.x);
    const first=singleFile(j,guide,goal,mark,side,dx);
    if(first!==null)return this.direct(first,dt);
    const course=route(j,guide,goal,side);
    if(course.sameStop && !mark.exact)return this.direct(waitOn(j.trail,course.approach,side),dt);
    const x=mark.follow && course.passing && dx<110?guide:goal;
    return this.pass(j,{guide,goal:x,side,dx,...course},dt);
  }
  direct(x,dt){this.edge(0,dt);return x;}
  pass(j,p,dt){
    const entering=this.feet.some(Boolean),close=p.dx<(entering?94:83);
    const brush=entering && p.dx<39;
    if(!close || !(p.cross||p.passing||brush))return this.direct(p.goal,dt);
    if(!canPass(j.trail,p.guide,j.wasm.guide_get(4)))return this.direct(waitOn(j.trail,p.m,p.side),dt);
    this.edge(CROSS,dt);
    if(!p.cross || Math.min(...this.feet)>=17 || p.dx>=SPACE+8)return p.goal;
    // Step aside only onto a tread his boots reach; across a drop he holds his place.
    const aside=p.m+p.side*SPACE;
    return walkable(j.trail,p.guide,aside)?aside:p.guide;
  }
}
