import { crossingX } from "../../scenery/terrain/thresholds.js";

export const ROOM = 960;
export const bound = (value, low, high) => Math.min(high, Math.max(low, value));

export class Trail {
  constructor(wasm, {position,camera,feet}, frontier, support, width) {
    this.wasm = wasm;
    this.soleHeight = wasm.sole_height && (x=>wasm.sole_height(0,x));
    this.count = wasm.scene_count();
    this.width = width;
    this.frontier = frontier;
    this.storyGate = Infinity;
    this.terrainCache = new Map();
    const x = this.reachable(position);
    this.savedFeet=x===position?feet:null;
    if (x === position && Number.isFinite(feet) && feet >= 0 && feet <= 540) this.restoreBody(0,x,feet,support);
    else wasm.actor_reset(x, this.gate);
    this.camera = this.insideCamera(x === position && Number.isFinite(camera) ? camera : x + 214);
    this.browsing = false;
    this.follow = false;
  }

  restoreBody(person,x,y,support) {
    if(this.wasm.body_restore_on && Number.isInteger(support) && support>=0 && support<=this.count) {
      this.wasm.body_restore_on(person,x,y,this.gate,support);
    }else if(person===0)this.wasm.actor_restore(x,y,this.gate);
    else this.wasm.guide_restore(x,y,this.gate);
  }

  resumePerson(person,pose,feet) {
    const resume=this.wasm.body_resume_pose;
    if(!resume || !Number.isFinite(feet))return false;
    const support=Number.isInteger(pose?.support)?pose.support:0xffffffff;
    if(pose?.grip===true)return Boolean(resume(person,1,pose.facing,feet,support));
    if(pose?.grip===false){resume(person,0,pose.facing,feet,support);return false;}
    return Boolean(resume(person,2,1,feet,support)||resume(person,2,-1,feet,support));
  }

  sceneAt(x) {
    return bound(Math.floor(x / ROOM), 0, this.count - 1);
  }
  get scene() {
    return this.sceneAt(this.x);
  }
  get x() {
    return this.wasm.actor_get(0);
  }
  get feet() {
    return this.wasm.actor_get(1);
  }
  get facing() {
    return this.wasm.actor_get(5);
  }
  get target() {
    return this.wasm.actor_get(6);
  }
  get supported() {
    return ![3, 4].includes(this.wasm.actor_get(4));
  }
  get supportScene() { return this.wasm.actor_get(11)-1; }
  posture() {
    const mode = this.wasm.actor_get(4);
    return { facing: this.facing, grip: mode === 5 || mode === 6, support:this.supportScene+1 };
  }
  restorePosture(pose, position) {
    if (position !== this.x) return;
    if(this.wasm.body_resume_pose ? this.resumePerson(0,pose,this.savedFeet) : this.legacyGrip(pose))return;
    if(this.wasm.actor_get(4)===4)this.wasm.actor_reset(this.x,this.gate);
    if(pose)this.wasm.actor_posture(0,pose.facing);
  }
  legacyGrip(pose) {
    if(pose?.grip===true)return this.wasm.actor_posture(1,pose.facing);
    return !pose && this.wasm.actor_get(4)===4 && (this.wasm.actor_posture(1,1)||this.wasm.actor_posture(1,-1));
  }
  get routeEnd() {
    return this.count * ROOM - 42;
  }
  get gate() {
    if (this.gateScene !== this.frontier) {
      this.gateScene = this.frontier;
      this.crossing = this.frontier >= Math.min(this.count, 63) ? this.routeEnd :
        this.frontier * ROOM + crossingX(this.frontier, this.terrain(this.frontier));
    }
    return Math.min(this.crossing, this.storyGate);
  }
  reachable(x) {
    return bound(x, 42, this.gate);
  }
  limitStory(gate) {
    this.storyGate = gate;
    if (this.x <= this.gate) return;
    this.wasm.actor_limit(this.gate);
    this.camera = this.insideCamera(this.x + 214);
  }
  insideCamera(x) {
    return bound(x, this.width / 2, this.count * ROOM - this.width / 2);
  }

  locomotion() {
    const get = this.wasm.actor_get;
    return { mode:get(4), brace:get(14), vx:get(2), vy:get(3), anchorX:get(7), anchorY:get(8),
      waterline:get(9), localWaterline:get(19)||get(9), swimEffort:get(20), supportScene:this.supportScene, walked:get(15), soleHeight:this.soleHeight,
      deckLeft:get(16),deckRight:get(17),stroke:get(18) };
  }

  refreshDaylight() {
      const side=this.wasm.daylight_get?.(0);
      if(side!==this.daylightSide) {
        this.terrainCache.delete(61);
        this.terrainCache.delete(62);
        this.daylightSide=side;
      }
  }
  terrain(scene) {
    if(scene===61 || scene===62)this.refreshDaylight();
    if (!this.terrainCache.has(scene)) {
      const pieces = Array.from({ length: this.wasm.terrain_count(scene) }, (_, i) => {
        const at = (field) => this.wasm.terrain(scene, i, field);
        return { kind: at(0), left: at(1), right: at(2), y0: at(3), y1: at(4), waterline: at(5) };
      });
      this.terrainCache.set(scene, pieces);
    }
    const pieces=this.terrainCache.get(scene);
    if(scene===40 && this.wasm.peep_get) {
      for(const [i,s] of pieces.entries()) {
        if(s.left===40*ROOM+849 || s.left===40*ROOM+885) {
          s.y0=this.wasm.terrain(scene,i,3);s.y1=this.wasm.terrain(scene,i,4);
        }
      }
    }
    if(scene===59 && this.wasm.breakwater_revision)this.refreshIce(pieces);
    return pieces;
  }

  refreshIce(pieces) {
    const revision=this.wasm.breakwater_revision();
    if(revision===this.iceRevision)return;
    this.iceRevision=revision;
    for(const [i,s] of pieces.entries()) {
      if(s.kind!==0 || s.left<59*ROOM+700 || s.right>59*ROOM+898)continue;
      s.y0=this.wasm.terrain(59,i,3);s.y1=this.wasm.terrain(59,i,4);
    }
  }

  safeSide(propX, preferred) {
    const sections = this.terrain(this.sceneAt(propX));
    const gap = sections.find((s) =>
      s.kind === 1 && propX - preferred * 22 > s.left && propX - preferred * 22 < s.right
    );
    return gap ? -preferred : preferred;
  }

  resize(width) {
    if (!Number.isFinite(width) || width <= 0) return;
    this.width = bound(width, 1, Math.min(this.count * ROOM, 2400));
    this.camera = this.insideCamera(this.camera);
  }

  visible() {
    const first = this.sceneAt(this.camera - this.width / 2 - 80);
    const last = this.sceneAt(this.camera + this.width / 2 + 80);
    return Array.from({ length: last - first + 1 }, (_, i) => first + i);
  }

  walk(x, y = 423, pace = 0, followIntent = true) {
    this.wasm.actor_limit(this.gate);
    this.wasm.actor_go(this.reachable(x), y, this.travelPace?.(pace) ?? pace);
    if (followIntent) this.browsing = false;
    this.follow = true;
  }

  stop() {
    this.wasm.actor_stop();
  }

  frameWork(target) {
    const margin=Math.min(54,this.width*.14);
    const reach=this.width*.5-margin;
    // A pair of visible hands and fittings is already framed. Keep the
    // second tap in the same place while Mara takes the short first reach.
    this.browsing=Math.abs(target-this.camera)<=reach && Math.abs(this.x-this.camera)<=reach;
  }

  pan(x) {
    this.browsing = true;
    this.camera = this.insideCamera(x);
  }

  tick(dt, holding) {
    this.wasm.actor_limit(this.gate);
    this.wasm.actor_tick(dt);
    if (holding || this.browsing || !this.follow) return;
    const lead = bound(this.width * 0.33, 110, 214);
    const aim = this.insideCamera(this.x + this.facing * lead);
    this.camera += (aim - this.camera) * (-Math.expm1(-dt * 4.5));
  }
}
