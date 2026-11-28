import { transitLoad } from "./carry-line.js";
import { directFeet,driveTarget } from "./work-drive.js";
import { bodyMode,canWork,noPurchase,walkToWork } from "./work-stance.js";
import { handhold } from "./handholds.js";
import { familyBelt } from "../../arcs/andri/evidence.js";
import { isWornPaper } from "../../circles/05-wrath/apparatus/deposition.js";
import { wornTally } from "../../circles/08-fraud/wicket/voices.js";
import { afterPlacement, spokenAtContact } from "../journey/observations.js";
import { describe, propAt, propName } from "../journey/machine.js";
import { contactPose,handling,leverage } from "./contact.js";
import { allowedAim } from "./workpiece.js";
import { ROOM } from "../journey/trail.js";

// The two viewing hoods open on the west. The bed's downhill post and
// the shelter hatch leave the uphill tread to Rocco and his cane.
const workingSide=new Map([[2000,1],[543,1],[4001,-1],[4007,-1],[4100,1],[4101,-1],[4102,1],[4103,1],[4104,-1]]);

function onPerson(action,prop){
  const {stage,wasm}=action.io;
  if(stage.trail.scene!==action.room)return false;
  return prop.kind===1221 || wornTally(wasm,prop) || (prop.kind===3500 && wasm.shirt_read(0))
    || isWornPaper(wasm,prop) || familyBelt(action.room,prop);
}

function faceFinishedWork(action) {
  const w=action.io.wasm;
  // A stationary operator can turn at the waist and remain looking at the
  // fitting. A foot still following a new destination owns its direction.
  if(w.actor_get(4)===0 && Math.abs(w.actor_get(0)-w.actor_get(6))<.1){
    w.actor_posture(0,action.facing);
  }
}

export class Action {
  constructor(io, prop) {
    this.io = io;
    this.id = prop.id;
    this.room = io.room;
    this.kind = prop.kind;
    this.start = { x: prop.x, y: prop.y };
    this.drive = { ...this.start };
    this.aim = { ...this.start };
    const globalX = this.room * ROOM + handhold(this.room, prop).x;
    const side=workingSide.get(prop.kind)??(io.stage.trail.x<=globalX?1:-1);
    this.facing = io.stage.trail.safeSide(globalX, side);
    this.mode = handling(prop);
    this.load = leverage(prop.kind, this.mode);
    this.phase = "approach";
    this.progress = 0;
    this.work = 0;
    this.held = false;
    this.hasAim = false;
    this.placing = false;
    this.returning = false;
    this.finished = false;
    io.stage.interruptWalk();
  }

  point(x, y, place = false) {
    if(place) {
      const facing=this.io.stage.backcourt.facingAt?.(this.kind,x,y);
      if(facing===1 || facing===-1)this.facing=facing;
    }
    this.hasAim = true;
    this.aim = allowedAim(this, x, y);
    this.placing = place;
    if (this.held && this.phase !== "grasp") this.change("operate");
  }

  change(phase) {
    if (this.phase !== phase) {
      this.phase = phase;
      this.progress = 0;
    }
  }

  acquire(prop) {
    const io = this.io;
    if (prop.interactive) io.wasm.grab(this.id);
    this.held = propAt(io.wasm, this.id).state === 1;
    if (this.held) {
      this.lastFoot={x:io.stage.trail.x,y:io.stage.trail.feet};
      this.drive = { x: prop.x, y: prop.y };
      const readsInHand=this.room===5 || prop.kind===1202 || ([15,17,21,34,51].includes(this.room) && prop.kind<900);
      const detail=readsInHand?spokenAtContact(io.wasm,prop,this.room,io.stage):"";
      io.stage.line(detail || propName(prop,this.room) + " in hand.");
      this.change("grasp");
    } else {
      io.stage.evidence.record(this.room, "inspections");
      this.mode = "inspect";
      if (prop.interactive) io.wasm.inspect(this.id);
      if (!io.stage.checkSolved(this.room)) {
        const signed = spokenAtContact(io.wasm,prop,this.room,io.stage);
        io.stage.line(signed || describe(prop,this.room));
      }
      io.stage.store();
      this.change("withdraw");
    }
  }

  attend(prop, dt) {
    const grip = handhold(this.room, prop);
    const onBelt = onPerson(this,prop);
    const inPlace = onBelt || walkToWork(this,grip.x,grip.y,false);
    if(this.noFooting && !onBelt){noPurchase(this);return;}
    if (!inPlace || !canWork(this) || !this.io.stage.backcourt.canMeet(this.kind)) {
      this.change("approach");
      return;
    }
    this.change("reach");
    this.progress = Math.min(1, this.progress + dt / 0.34);
    if (this.progress === 1) this.acquire(prop);
  }

  support(dt) {
    if(!canWork(this)){this.change("operate");return;}
    this.progress = Math.min(1, this.progress + dt / 0.26);
    if (this.progress < 1) return;
    const io = this.io;
    if (this.returning) io.wasm.cancel();
    else {
      io.wasm.release();
      io.stage.evidence.record(this.room, "placements");
    }
    this.held = false;
    io.stage.notify({ type: "place", propKind: this.kind, mode: this.mode, area: this.room,
      seated:io.wasm.prop(this.id,4)===2,worldX: this.room * ROOM + this.drive.x, load: this.load });
    if (!io.stage.checkSolved(this.room) && !this.returning) afterPlacement(io.stage, this.id);
    io.stage.store();
    this.change("withdraw");
  }

  approachLoad(prop) {
    if(!canWork(this) && this.mode!=="carry")this.detached=true;
    if(this.detached) {
      const at=handhold(this.room,prop);
      if(!walkToWork(this,at.x,at.y,false) || !canWork(this))return false;
      this.detached=false;
    }else if(!canWork(this) || this.mode==="carry" && [3,4,5,6].includes(bodyMode(this)))directFeet(this,prop);
    return true;
  }
  operate(prop, dt) {
    if(!this.approachLoad(prop) || transitLoad(this,prop,dt) || !canWork(this) || !this.hasAim)return;
    const inPlace=driveTarget(this,prop,dt);
    this.progress=inPlace?1:.5;
    if(inPlace && this.placing)this.change("set-down");
  }

  cancel() {
    if (!this.held) {
      this.finished = true;
      this.io.stage.interruptWalk();
      return;
    }
    this.returning = true;
    this.point(this.start.x, this.start.y, true);
  }

  tick(dt) {
    if (this.finished) return;
    const prop = propAt(this.io.wasm, this.id);
    if (this.phase === "approach" || this.phase === "reach") this.attend(prop, dt);
    else if (this.phase === "grasp") {
      this.progress = Math.min(1, this.progress + dt / 0.18);
      if (this.progress === 1) this.change("operate");
    } else if (this.phase === "operate") this.operate(prop, dt);
    else if (this.phase === "set-down") this.support(dt);
    else {
      this.progress = Math.min(1, this.progress + dt / 0.25);
      this.finished = this.progress === 1;
      if(this.finished && !this.returning)faceFinishedWork(this);
    }
  }

  pose() {
    return contactPose(this, this.io.stage, propAt(this.io.wasm, this.id));
  }
}
