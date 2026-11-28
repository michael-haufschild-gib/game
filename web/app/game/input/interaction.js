import { offeredSocket } from "../journey/receivers.js";
import { ROOM } from "../journey/trail.js";
import { Action } from "./action.js";
import { familyBelt } from "../../arcs/andri/evidence.js";
import { isWornPaper } from "../../circles/05-wrath/apparatus/deposition.js";
import { cursorTarget, handhold, hitProp } from "./handholds.js";
import { describe, propAt, propName } from "../journey/machine.js";

export class Interaction {
  constructor(wasm, stage) {
    this.wasm = wasm;
    this.stage = stage;
    this.focus = -1;
    this.room = 0;
    this.pointer = null;
    this.action = null;
  }

  get held() {
    return this.action?.held ? this.action.id : -1;
  }
  get selected() {
    return this.action && this.action.phase !== "withdraw" ? this.action.id : -1;
  }

  begin(id) {
    const item = propAt(this.wasm, id);
    this.focus = id;
    this.stage.trail.frameWork(this.room*ROOM+handhold(this.room,item).x);
    this.action = new Action(this, item);
    if (isWornPaper(this.wasm, item)) this.stage.line("Mara reaches under her belt for Ada’s oilskin.");
    else if (familyBelt(this.room,item)) this.stage.line("Mara draws the folded fish ticket out of her sash.");
    else this.stage.line(item.interactive ? "Mara goes to the " + propName(item,this.room).toLowerCase() + "." : describe(item,this.room));
  }

  point(x, y, place = false) {
    if (place)this.stage.trail.frameWork(this.room*ROOM+x);
    this.action?.point(x, y, place);
  }
  nudge(dx, dy) {
    if (!this.action) return;
    const target = this.action.aim;
    this.point(target.x + dx, target.y + dy);
    this.focus = this.action.id;
  }

  down(x, y, radius, hit=hitProp(this.wasm,this.room,x,y,radius,this.stage)) {
    if (this.pointer) return false;
    const id = hit?.prop.id ?? -1;
    const choosing = this.selected !== -1;
    if (!choosing && !hit) return false;
    if (!choosing) this.begin(id);
    const same = id === this.selected;
    this.pointer = {
      x,
      y,
      radius,
      choosing,
      same,
      base: propAt(this.wasm, this.selected),
      viaTail: same && hit.viaTail,
      viaBody: same && hit.viaBody,
      moved: false,
    };
    if (!choosing) this.action.firstPress = { ...this.pointer };
    return true;
  }

  move(x, y) {
    const p = this.pointer;
    if (!p || !Number.isFinite(x) || !Number.isFinite(y)) return false;
    if (Math.hypot(x - p.x, y - p.y) > Math.max(3, p.radius * 0.23)) p.moved = true;
    if (p.moved) {
      const to = p.same ? cursorTarget(this.room, p, x, y) : { x, y };
      this.point(to.x, to.y);
    }
    return true;
  }

  up(x, y) {
    const p = this.pointer;
    if (!p) return false;
    if (!this.move(x, y)) {
      this.cancel();
      return false;
    }
    this.pointer = null;
    if (p.choosing && p.same && !p.moved) return this.reselect(p);
    if (p.choosing || p.moved) {
      const hit = hitProp(this.wasm, this.room, x, y, p.radius,this.stage);
      const aim = p.same ? cursorTarget(this.room, p, x, y) : { x, y };
      this.placeAt(hit,aim.x,aim.y,{x,y,radius:p.radius});
    }
    return true;
  }

  placeAt(hit,x,y,release) {
    const socket=offeredSocket(this,release.x,release.y,release.radius);
    if(socket){this.point(socket.x,socket.y,true);return;}
    if(hit && hit.prop.id!==this.selected && hit.viaTail && !hit.viaBody) this.point(hit.prop.x,hit.prop.y,true);
    else this.point(x,y,true);
  }

  reselect(press) {
    const first = this.action.firstPress;
    if (!first || Math.hypot(press.x - first.x, press.y - first.y) < Math.max(1.5, press.radius * 0.09)) {
      this.cancel();
      return true;
    }
    if(press.viaBody && first.viaTail) {
      this.point(press.x,press.y,true);
      return true;
    }
    const target = cursorTarget(this.room, first, press.x, press.y);
    this.point(target.x, target.y, true);
    return true;
  }

  tick(dt) {
    if (!this.action) return;
    this.stage.rooms.select(this.room);
    this.action.tick(dt);
    if (this.action.finished) this.endAction();
  }

  endAction() {
    this.action = null;
    if(this.stage.scene!==this.room && !this.pointer){
      this.room=this.stage.scene;
      this.focus=-1;
    }
  }

  cancel() {
    this.pointer = null;
    this.action?.cancel();
    if (this.action?.finished) this.endAction();
  }
}
