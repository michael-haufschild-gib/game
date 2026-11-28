import { landingRoom } from "../journey/landing.js";
import { hitProp, reachableGrip } from "./handholds.js";
import { ROOM } from "../journey/trail.js";
import { groundAt } from "../journey/ground.js";
import { Dipping } from "./dipping.js";
import { shoreSite } from "../journey/shore.js";
import { deckAt } from "../journey/rides.js";

export class Hands {
  constructor(journey) {
    this.journey = journey;
    this.ground = null;
    this.dip = null;
  }

  down(x, y, radius,screenX=x-this.journey.trail.camera) {
    const j = this.journey;
    if (!this.available(x, y, radius)) return false;
    j.evidence.input();
    this.stopWater();
    if (j.drama.down(j, x, y, radius)) return true;
    j.drama.cancel(j);
    return this.stageDown(x,y,radius,screenX);
  }

  stageDown(x,y,radius,screenX) {
    const j=this.journey;
    const carrying=j.input.selected!==-1;
    const scene=carrying?j.input.room:j.trail.sceneAt(x);
    const local=x-scene*ROOM;
    j.rooms.select(scene);
    const deck=deckAt(j.trail,x,y,radius);
    const hit=hitProp(j.wasm,scene,local,y,radius,j);
    const reachable=hit && reachableGrip(j.trail,scene,hit.prop);
    const onDeck=deck!==null && landingRoom(scene) && hit?.prop.id===6;
    const operating=carrying?hit?.prop.id===j.input.selected:reachable && !onDeck && (deck===null || hit.prop.interactive);
    if (operating) {
      j.rooms.visit(scene);
      j.input.room=scene;
      return j.input.down(local,y,radius,hit);
    }
    return this.lookOrWalk({x,y,radius,carrying,hit,deck,screenX});
  }

  lookOrWalk({x,y,radius,carrying,hit,deck,screenX}) {
    const j=this.journey;
    if (!carrying) j.interruptWalk();
    this.ground = {
      x,
      y,
      carrying,
      destination:hit,
      walking: !carrying && groundAt(j.trail, x, y, radius),
      radius,
      startCam:x-screenX,
      offset:screenX,
      site:!carrying && deck===null?shoreSite(j,x,y):null,
      deck,
      stroking:false,
      age: 0,
      panned: false,
    };
    return true;
  }

  available(x, y, radius) {
    const j = this.journey;
    return j.started && !this.ground && !j.drama.pointer && !j.input.pointer &&
      [x, y, radius].every(Number.isFinite);
  }

  move(x, y,screenX=x-this.journey.trail.camera) {
    const j = this.journey;
    if (!Number.isFinite(x) || !Number.isFinite(y)) return false;
    if (this.ground || j.input.pointer) j.evidence.input();
    if (j.drama.pointer) {j.paperorchestra.drag(j,x,y);return true;}
    if (!this.ground) {
      j.rooms.select(j.input.room);
      return j.input.move(x - j.input.room * ROOM, y);
    }
    return this.moveOnStage(x,y,screenX);
  }

  moveOnStage(x,y,screenX) {
    const g=this.ground,j=this.journey;
    if (g.stroking) {
      const site=shoreSite(j,x,y);
      if (site) this.dip?.point(site);
      return true;
    }
    const motion = screenX-g.offset;
    if (Math.abs(motion) > Math.max(4, g.radius * 0.28, Math.abs(y-g.y)*.7)) g.panned = true;
    if (g.panned) j.trail.pan(g.startCam - motion);
    return true;
  }

  up(x, y,screenX) {
    const j = this.journey;
    if (j.drama.up(j, x, y)) return true;
    if (!this.ground) {
      j.rooms.select(j.input.room);
      return j.input.up(x - j.input.room * ROOM, y);
    }
    const g = this.ground;
    if (!this.move(x, y,screenX)) {
      this.cancel();
      return false;
    }
    this.ground = null;
    if (g.stroking) {if (this.dip) this.dip.held=false;return true;}
    if (g.panned) return true;
    if (g.carrying) {
      if (j.input.selected!==-1) j.input.placeAt(g.destination,x-j.input.room*ROOM,y,{x:x-j.input.room*ROOM,y,radius:g.radius});
      return true;
    }
    if (x>j.trail.gate && g.age<.34) {j.atThreshold(x,y);return true;}
    if (g.site) {this.dip=new Dipping(j,g.site,false);return true;}
    return this.walkFrom(g,x,y);
  }

  walkFrom(g,x,y) {
    const j=this.journey;
    if (!g.walking) return true;
    if (g.age < 0.34) {
      j.walk(x,y);
      if(g.deck!==null) j.wasm.actor_board?.(j.trail.sceneAt(x),x);
    }
    else j.trail.stop();
    return true;
  }

  tick(dt) {
    if (this.dip) {
      this.dip.tick(dt);
      if (this.dip.finished) this.dip=null;
    }
    const g = this.ground;
    if (!g || g.panned || g.stroking) return;
    g.age += dt;
    if (g.site && g.age>=0.25) {
      this.dip=new Dipping(this.journey,g.site,true);
      g.stroking=true;
      return;
    }
    if (g.age < 0.34 || !g.walking) return;
    const j = this.journey;
    const direction = Math.sign(g.x - j.trail.x);
    g.direction ??= direction;
    j.trail.walk(j.trail.x + g.direction * 190, g.y, 1);
  }

  waterPose() {return this.dip?.pose() ?? null;}

  stopWater(withdraw=false) {
    if (!this.dip && !this.ground?.site) return false;
    this.journey.trail.stop();
    if (!withdraw || !this.dip?.withdraw()) this.dip=null;
    if (this.ground?.site) this.ground=null;
    return true;
  }

  cancel() {
    const j = this.journey;
    if (this.ground?.carrying) { this.ground=null; return; }
    this.stopWater(true);
    this.ground = null;
    j.drama.cancel(j);
    j.rooms.select(j.input.room);
    j.input.cancel();
  }
}
