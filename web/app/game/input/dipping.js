import { approach } from "./contact.js";
import { bound } from "../journey/trail.js";
import { bodyPose } from "../../cast/company/gait.js";

const smooth = (n) => n*n*(3-2*n);
const still={moving:0,distance:0,sitting:0};

function armLimit(j,site,action,wrist) {
  const torso=bodyPose({floorY:j.floorY,action,locomotion:j.trail.locomotion()},still);
  const shoulderX=j.trail.x+(torso.shoulder[0]+1)*site.facing;
  const shoulderY=j.floorY+torso.shoulder[1]+1;
  const dx=wrist.x-shoulderX,dy=wrist.y-shoulderY;
  const gain=Math.min(1,37.95/Math.max(0.001,Math.hypot(dx,dy)));
  return {x:shoulderX+gain*dx,y:shoulderY+gain*dy};
}

export class Dipping {
  constructor(journey,site,held) {
    this.j = journey;
    this.site = site;
    this.held = held;
    this.phase = "approach";
    this.progress = 0;
    this.travel = 0;
    this.work = 0;
    this.targetX = site.x;
    this.wrist = site.x;
    this.finished = false;
    this.entered = false;
    this.soundTravel = 0;
    this.soundAt = 0;
    this.lastX=journey.trail.x;
    this.stalled=0;
    this.j.trail.walk(site.stand,site.floor);
  }

  point(site) {
    this.targetX=site.x;
    const ahead=(site.x-this.j.trail.x)*this.site.facing;
    if (this.phase==="approach" || site.pool!==this.site.pool || ahead<3 || ahead>38) {
      this.site=site;
      this.phase="approach";
      this.progress=0;
      this.travel=0;
      this.entered=false;
      this.work=0;
      this.j.trail.walk(site.stand,site.floor);
    }
  }

  tick(dt) {
    if (this.phase==="approach") return this.arrive(dt);
    if (this.phase==="dip") return this.stroke(dt);
    this.progress=Math.min(1,this.progress+dt/(this.phase==="reach" ? 0.55 : 0.35));
    if (this.progress<1) return;
    if (this.phase==="withdraw") {this.finished=true;return;}
    this.phase="dip";
    this.entered=this.disturb(11,true);
  }

  arrive(dt) {
    const t=this.j.trail;
    if (this.site.stand!==t.reachable(this.site.stand)) {this.finished=true;return;}
    const mode=t.locomotion().mode;
    const distance=Math.abs(t.x-this.site.stand);
    const stationary=Math.abs(t.x-this.lastX)<0.001 && [0,7,8].includes(mode);
    this.stalled=stationary && distance>1.15 ? this.stalled+dt : 0;
    this.lastX=t.x;
    if (this.stalled>0.60) {t.stop();this.finished=true;return;}
    if (distance>1.15 || ![0,7,8].includes(mode)) return;
    if (Math.abs(t.feet-this.site.floor)>(this.site.swim ? 4 : 2)) return;
    this.wrist=this.site.x;
    this.progress=0;
    this.phase="reach";
  }

  stroke(dt) {
    this.work+=dt;
    if (!this.entered) this.entered=this.disturb(11,true);
    const previous=this.wrist;
    const t=this.j.trail;
    const opening=(this.site.x-this.site.stand)*this.site.facing;
    const low=t.x+this.site.facing*Math.min(opening,14), high=t.x+this.site.facing*Math.max(opening,34);
    const attainable=bound(this.targetX,Math.min(low,high),Math.max(low,high));
    this.wrist=approach(this.wrist,attainable,dt*45);
    const distance=Math.abs(this.wrist-previous);
    this.travel+=distance;
    this.soundTravel+=distance;
    if (this.travel>=3.5) {
      const audible=this.work-this.soundAt>=0.53 && this.soundTravel>=19;
      const wet=this.disturb(Math.min(13,4.8+0.075*distance/dt),audible);
      if (wet && audible) {this.soundAt=this.work;this.soundTravel=0;}
      this.travel%=3.5;
    }
    if (!this.held && this.work>=(this.entered ? 0.18 : 0.65)) {
      this.phase="withdraw";this.progress=0;
    }
  }

  withdraw() {
    if (this.phase==="approach") return false;
    if (this.phase==="withdraw") return true;
    this.progress=this.phase==="reach" ? 1-this.progress : 0;
    this.phase="withdraw";
    this.held=false;
    this.entered=false;
    return true;
  }

  disturb(strength, sound) {
    const {x,y} = this.hand();
    if (y<this.surface(x)) return false;
    const reached=this.j.wet.touch(x,y,strength,this.site.pool);
    if (reached && sound) this.j.notify({type:"water",waterSource:"hand",worldX:x,strength});
    return reached;
  }

  surface(x) {
    return this.j.wet.heightAt(x,this.site.pool ?? this.j.wet.surfaceY);
  }

  posture() {
    return {mode:"dip",phase:this.phase,load:0.12,kneel:this.site.swim ? 0 : this.amount(),
      overhang:bound((this.site.level-this.j.floorY-8)/33,0,1)};
  }

  hand() {
    const t=this.j.trail;
    const fraction=this.amount();
    const rest=t.x+this.site.facing*13;
    const wet=this.surface(this.wrist)+1.4;
    const wrist={x:rest+(this.wrist-rest)*fraction,y:t.feet-47+(wet-t.feet+47)*fraction};
    return armLimit(this.j,this.site,{...this.posture(),handY:wrist.y},wrist);
  }

  amount() {
    if (this.phase==="approach") return 0;
    if (this.phase==="dip") return 1;
    const t=smooth(this.progress);
    return this.phase==="withdraw" ? 1-t : t;
  }

  pose() {
    const j=this.j, hand=this.hand();
    const facing=this.phase==="approach" ? j.trail.facing : this.site.facing;
    return {...this.posture(),room:j.scene,propId:-1,tool:"hand",facing,progress:this.progress,
      targetWorldX:this.targetX,targetY:this.site.level,handWorldX:hand.x,handY:hand.y,
      contactWorldX:this.wrist,contactY:this.site.level,contacted:this.phase==="dip" && this.entered,
      effortTime:this.work};
  }
}
