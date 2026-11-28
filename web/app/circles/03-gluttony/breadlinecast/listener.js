import { ease } from "./supper.js";

const origin=15*960;
const unit=n=>Math.max(0,Math.min(1,n));

export class HatchListener{
  constructor(j,mark,answer){
    this.scene=15;this.mark={...mark};this.answer=answer;
    this.facing=mark.direction;this.x=origin+mark.x;
    this.y=mark.y;this.stance=this.x-this.facing*25;
    this.phase="approach";this.progress=0;this.applied=false;
    this.notify=j.notify;
    j.trail.walk(this.stance,423);j.trail.frameWork(this.x);
  }
  tick(trail,dt){
    if(this.phase==="approach"){
      if(Math.abs(trail.x-this.stance)>1.9 || Math.abs(trail.feet-423)>2 || !trail.supported)return false;
      trail.wasm.actor_posture(0,this.facing);this.phase="reach";
    }
    const arriving=this.phase==="reach";
    this.progress=unit(this.progress+dt/(arriving?.85:3.55));
    if(this.progress<1)return false;
    if(!arriving)return true;
    const {served,line}=this.answer();
    this.served=served;this.mark.observation=line;
    this.notify({type:"bread-listener",role:this.mark.role,served,worldX:this.x,area:this.scene});
    this.phase="withdraw";this.progress=0;
    return false;
  }
  performance(){
    if(this.phase==="approach")return undefined;
    if(this.phase==="reach")return {role:this.mark.role,attention:ease(this.progress),reply:0};
    return {role:this.mark.role,served:this.served,attention:1-ease((this.progress-.8)*5),
      reply:ease(this.progress*4.8)*(1-ease((this.progress-.7)/.3))};
  }
  pose(trail){
    const hand=this.performance()?.attention??0;
    // With her boots on the public tread, Mara holds her hand beside her own
    // cheek. The distant serving sill is well above her physical reach.
    const x=trail.x+this.facing*(10-7*hand),y=trail.feet-48-45*hand;
    return {room:15,propId:-1,phase:this.phase,mode:"inspect",tool:"hand",hands:1,load:.09,
      targetWorldX:x,targetY:y,handWorldX:x,handY:y,contactWorldX:x,contactY:y,
      pivotWorldX:x,pivotY:y,contacted:this.applied,progress:this.progress,facing:this.facing,effortTime:0};
  }
}
