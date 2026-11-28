import { Exchange } from "../../../game/drama/contact.js";
import { addressed,clamp,fitting } from "./geometry.js";

export class TreadTurn extends Exchange {
  constructor(trail,mark,house){
    super(trail,6,mark);
    this.house=house;this.closing=mark.tread==="close";
    this.target=mark.peek ? .28 : Number(!this.closing);this.age=0;
    this.stance=trail.reachable(6*960+mark.stance);
    this.facing=Math.sign(this.x-this.stance);
    trail.walk(this.stance,mark.side==="pin"?409:423);
    trail.frameWork(this.x);
  }
  tick(trail,dt){
    if(this.phase==="withdraw")return super.tick(trail,dt);
    if(this.phase==="approach"){
      if(!trail.supported || Math.abs(trail.x-this.stance)>2.4)return false;
      this.phase="reach";
    }
    if(this.phase==="reach"){
      this.progress=clamp(this.progress+dt/.35);
      if(this.progress===1){this.phase="work";this.house.sound("tread",this.x);}
      return false;
    }
    this.age+=dt;this.progress=1;
    const at=fitting(this.mark.side,this.house.data);
    this.x=addressed(at);this.y=at.y;
    const bearing=this.closing?this.house.data[6]:this.house.data[2];
    const complete=this.mark.peek?this.house.data[0]>.24:bearing;
    if(complete){this.phase="withdraw";this.progress=0;}
    return false;
  }
  pose(trail){
    const p=super.pose(trail);
    p.kneel=clamp((p.handY-trail.feet+30)/25);
    p.mode=this.mark.side!=="line"&&p.kneel>.02?"dip":"pull";p.load=.63;p.effortTime=this.age;
    p.contacted=this.phase==="work"||this.phase==="withdraw";
    return p;
  }
}


export class PaperReach extends Exchange {
  constructor(trail,scene,mark){
    super(trail,scene,mark);
    const origin=scene*960,local=this.stance-origin;
    if(local<744||local>=810)return;
    const bank=mark.x<777?741:813;
    this.stance=origin+bank;
    this.facing=Math.sign(this.x-this.stance)||1;
    trail.walk(this.stance,bank===741?423:409);trail.frameWork(this.x);
  }
  pose(trail){
    const p=super.pose(trail);
    p.kneel=clamp((p.handY-trail.feet+30)/25);
    if(p.kneel>.04)p.mode="dip";
    return p;
  }
}
