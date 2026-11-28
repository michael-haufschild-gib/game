import { Exchange } from "../../../game/drama/contact.js";
import { between,clamp,nib,pin } from "./score.js";

const lengths=[1.92,2.36,1.5,1.18];
const from=(trail,dir)=>({x:trail.x+dir*10,y:trail.feet-46});
const local=p=>({x:61*960+p.x,y:p.y});
export function signingProgress(t){
  return clamp((t-.27)/.59);
}
export class LeafTurn extends Exchange {
  constructor(trail,scene,mark){
    super(trail,scene,mark);
    this.beat=mark.leafBeat;
    this.facing=mark.face;
    this.stance=scene*960+mark.foot;
    trail.walk(this.stance,mark.y+36);
  }
  tick(trail,dt){
    if(this.phase==="approach"){
      if(Math.abs(trail.x-this.stance)>2.4||!trail.supported)return false;
      this.phase="reach";
    }
    const last=this.phase==="withdraw";
    const seconds=last?(this.beat===2?1.7:.55):lengths[this.beat];
    this.progress=clamp(this.progress+dt/seconds);
    if(this.progress<1)return false;
    if(last)return true;
    this.phase="withdraw";this.progress=0;return false;
  }
  support(mark,out){
    if(this.beat!==3)return mark;
    const t=out?1:clamp((this.progress-.45)/.5);
    return {x:mark.x+4*t,y:mark.y-32*t};
  }
  pose(trail){
    const a=super.pose(trail);
    if(this.phase==="approach")return a;
    const out=this.phase==="withdraw",lift=out?1-this.progress:clamp(this.progress/.26);
    const rest=from(trail,this.facing),mark={x:this.x,y:this.y};
    const time=out?1:signingProgress(this.progress);
    const right=this.beat===1?local(nib(1,time)):this.support(mark,out);
    const left=this.beat===1?local(pin(-2,3)):null;
    const grip=between(rest,right,lift);
    Object.assign(a,{hands:left?2:1,contacted:lift>.78,handWorldX:grip.x,handY:grip.y});
    if(left){
      const second=between(rest,left,lift);
      a.otherWorldX=second.x;a.otherY=second.y;
    }
    return a;
  }
}
export function leafTurn(trail,scene,mark){
  return Number.isInteger(mark.leafBeat)?new LeafTurn(trail,scene,mark):null;
}
