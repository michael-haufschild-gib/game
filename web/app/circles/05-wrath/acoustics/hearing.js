import { Calls,who } from "./calls.js";
import { base,geometry,lips } from "./geometry.js";
import { duration,pressure } from "./pulse.js";

export class RiverVoices{
  constructor(w){
    this.w=w;this.calls=new Calls(w);this.now=null;this.queue=[];this.serial=0;this.picture=null;
  }
  // A call is a live performance. The actual hearing owns the restored
  // positions, chair, passengers and choice. A page reload holds no old sound.
  save(){return undefined;}
  listen(kind,room){
    if(!this.w.hearing_read||![30,31].includes(room)||![2205,2206].includes(kind))return;
    const [first,...reply]=who(this.w,kind,room);
    if(first){this.start(first);this.queue=reply;}
  }
  start(role){
    this.now={role,age:0,serial:++this.serial};
  }
  stop(){
    if(!this.now)return;
    this.now=null;this.queue=[];this.picture=null;
  }
  inReach(x){return x>=350&&x<=1320&&this.w.hearing_read(0)>0;}
  tick(j,dt){
    if(!this.w.hearing_read||!j.started)return;
    const x=j.trail.x-base;
    if(!this.inReach(x)){this.calls.leave();this.stop();return;}
    const next=this.calls.walking(this.w,x);
    if(!this.now&&next)this.start(next);
    if(!this.now)return;
    this.now.age+=dt;
    const departed=this.now.role==="ada"&&this.w.hearing_read(19);
    if(departed||this.now.age>duration(this.now.role)+.12){
      if(!this.queue.length){this.stop();return;}
      this.start(this.queue.shift());
    }
    this.sample();
  }
  sample(){
    const {role,age,serial}=this.now,s=geometry(this.w,role);
    const reeds=lips.map((p,i)=>{
      const lag=(54+Math.hypot(p[0]-s.source[0],p[1]-s.source[1]))/(48*343);
      return pressure(role,age-lag)*(.06+.94*s.open[i]);
    });
    this.picture={...s,age,serial,reeds,pulse:pressure(role,age)};
  }
  snapshot(scene){return scene===30||scene===31?this.picture:null;}
}
