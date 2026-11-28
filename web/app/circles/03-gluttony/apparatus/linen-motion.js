import { readMachine } from "../../../game/journey/machine.js";
import { rainHands } from "./lower-blocking.js";

// The household can return to the rail in a different visit. Its attachment
// position belongs to the journey; velocity in the hanging linen dies offstage.
export class FeastLinen {
  constructor(wasm){this.wasm=wasm;this.present=false;}
  open(seam){
    if(!this.present){
      this.wasm.feast_linen_reset(seam);
      this.present=true;
    }
  }
  step(dt,quiet){
    const w=this.wasm;
    if(!w.feast_linen_step)return;
    const s=readMachine(w,14),seam=w.prop(0,1),p=rainHands(s);
    this.open(seam);
    const reach=Math.max(0,1-Math.hypot(p.hand[0]-450,p.hand[1]-277)/5);
    w.feast_linen_finger(...p.hand,p.departed?0:reach*(1-p.flake));
    w.feast_linen_step(dt,seam,454.6,1,Number(quiet));
  }
  picture(seam){
    const w=this.wasm;
    if(!w.feast_linen_points)return null;
    this.open(seam);
    if(this.panels?.[0].points.buffer!==w.memory.buffer){
      this.panels=[0,1].map(i=>({
        points:new Float32Array(w.memory.buffer,w.feast_linen_points(i),98),
        water:new Float32Array(w.memory.buffer,w.feast_linen_wet(i),49),
      }));
    }
    return this.panels;
  }
}
