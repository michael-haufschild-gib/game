import { actorParts } from "../../company/mara-parts.js";
import { actorPose } from "../../company/actor-pose.js";
import { advanceGait } from "../../company/gait/walking.js";
import { armPins } from "../../company/arms.js";
import { Fibres } from "./fibres.js";
import { mounts } from "./seams.js";
import { cover,nearby,wearer } from "./water.js";

const roles=["mara","silvio"];
export class WetCostumes {
  constructor(saved){
    this.motion=roles.map(()=>({distance:0,moving:0,sitting:0}));
    this.clothes=roles.map(role=>new Fibres(saved?.version===1?saved[role]:null,role));
    this.elapsed=saved?.version===1 && Number.isFinite(saved.elapsed) && saved.elapsed>=0 && saved.elapsed<.05?saved.elapsed:0;
  }
  tick(j,dt){
    if(!j.started)return;
    this.elapsed+=dt;
    if(this.elapsed<.049999)return;
    const step=this.elapsed;this.elapsed=0;
    this.dress(j,0,step);
    if(j.guide.available)this.dress(j,1,step);
  }
  dress(j,i,dt){
    const cloth=this.clothes[i],guide=i===1;
    const pools=nearby(j.trail,guide?j.guide.x:j.trail.x);
    if(!pools.length){cloth.dry(dt);return;}
    const s=wearer(j,guide,dt),motion=this.motion[i];
    advanceGait(motion,s);
    const parts=actorParts[roles[i]],body=actorPose(s,motion);
    const arms=[false,true].map(far=>({...armPins(s,body,motion,far,roles[i]),
      rolled:far?s.wardrobe?.rolled:s.wardrobe?.rolledOther}));
    cloth.immerse(parts,s,mounts(parts,body,motion,arms),cover(j,s,pools),dt);
  }
  snapshot(){
    const [m,g]=this.clothes;
    if(!m.active && !g.active)return null;
    return {mara:m.active?m.water:null,silvio:g.active?g.water:null};
  }
  save(){
    const [m,g]=this.clothes;
    if(!m.active && !g.active)return undefined;
    return {version:1,mara:m.save(),silvio:g.save(),elapsed:this.elapsed};
  }
}
