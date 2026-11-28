import { ROOM } from "../journey/trail.js";
export const WASH_DRAIN_X=634;
const WASTE_SCENE=18;
const PIPE_MOUTH_Y=445;

function mouths(w) {
  const upper=w.meter(4),lower=w.meter(5);
  return (369*upper+529*lower)/Math.max(0.001,upper+lower);
}
function basins(w) {
  const open=[9,10,11].filter((id) => w.prop(id,4)===2);
  const receivers=open.length ? open : [9,10,11];
  return receivers.reduce((sum,id) => sum+w.prop(id,1),0)/receivers.length;
}
// The point at which the stream strikes its real receiver. Local tanks and
// printing cradles have their own liquid volume in the native apparatus.
const circuits = new Map([
  [0,() => 618],[4,() => 539],[6,() => 443],
  [14,(w) => w.meter(4)],[15,() => 663],[16,(w) => w.prop(1,1)],
  [18,mouths],[19,basins],[32,() => 540],[39,() => 405],
  [44,(w) => 497+(w.prop(2,1)-520)/82*121+21*(w.prop(0,2)-350)/53],
  [46,() => 472],[48,() => 354],[59,(w) => w.prop(2,1)],[62,() => 691],
]);

export class Discharges {
  constructor() {
    this.running=new Map();
    this.effluent=0;
    this.volume=0;
    this.falling=[];
  }

  sample(j,scene) {
    const outlet=circuits.get(scene);
    if (!outlet) return;
    const force=Math.abs(j.wasm.meter(6));
    const was=this.running.get(scene);
    if (force<0.045) {this.running.set(scene,false);return;}
    if (force<0.09 || was) return;
    this.running.set(scene,true);
    // Entering a restored running plant should not replay its opening impact.
    if (was===undefined) return;
    const worldX=scene*ROOM+outlet(j.wasm);
    j.notify({type:"water",waterSource:"sluice",worldX,strength:Math.min(30,10+force*15)});
  }

  drain(j,scene,dt) {
    if (scene!==WASTE_SCENE) return;
    this.effluent=j.wasm.meter(9);
    this.volume+=this.effluent*dt;
    if (this.volume<0.021) return;
    const fall=Math.sqrt(2*Math.max(0,j.wet.surfaceY-PIPE_MOUTH_Y)/565);
    this.falling.push({at:j.wet.clock+fall,force:4+50*this.effluent});
    this.volume%=0.021;
  }

  land(water) {
    const x=WASTE_SCENE*ROOM+WASH_DRAIN_X;
    while (this.falling.length && this.falling[0].at<=water.clock) {
      const drop=this.falling.shift();
      const y=water.heightAt(x,water.surfaceY)+2;
      water.touch(x,y,drop.force);
    }
  }
}
