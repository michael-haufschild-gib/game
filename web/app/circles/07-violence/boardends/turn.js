import { Exchange } from "../../../game/drama/contact.js";
import { clamp,ease,pin,line } from "./score.js";
import { contact,movement,palm,transported } from "./load.js";

export class BoardTurn extends Exchange {
  constructor(j,scene,mark,house){
    super(j.trail,scene,mark);
    this.house=house;
    if(mark.boardFrom===5 && mark.boardTo===6){this.mark={...mark,x:829,y:386};this.x=scene*960+829;}
    this.origin=scene*960;
    this.facing=mark.face;this.stance=this.origin+mark.foot;
    this.initial=mark.boardFrom;
    this.rest=house.rests(j);
    this.walking=mark.boardFrom===5&&mark.boardTo===6;
    j.trail.walk(this.stance,423,[1,3,6,8].includes(this.initial)?2:0);
  }
  tick(trail,dt){
    if(this.phase==="approach"){
      if(Math.abs(trail.x-this.stance)>2.1||Math.abs(trail.feet-423)>3)return false;
      if(this.walking && this.house.girl<844.96)return false;
      this.phase="reach";
    }
    const taking=this.phase==="reach";
    const span=taking?(this.initial===6?1.82:1.05):.51;
    this.progress=clamp(this.progress+dt/span);
    if(this.progress<1)return false;
    if(!taking)return true;
    this.phase="withdraw";this.progress=0;return false;
  }
  pages(trail){
    return movement(this,trail,this.rest,this.house.girl,this.initial);
  }
  pose(trail){
    if(this.phase==="approach")return transported(this.initial,trail,this.origin)??super.pose(trail);
    const a=super.pose(trail),out=this.phase==="withdraw";
    const p=contact(this,trail,this.pages(trail));
    const destination=this.mark,common=pin(destination.x,destination.y);
    const at=out?line(common,palm(trail,this.origin,this.facing),ease(this.progress)):p;
    return {...a,phase:"operate",hands:2,contacted:true,mode:this.initial===4?"push":"carry",load:.5,
      handWorldX:this.origin+at.x,handY:at.y,otherWorldX:this.origin+at.x-9*this.facing,otherY:at.y+2.5};
  }
}
