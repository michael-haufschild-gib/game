import { FeastLinen } from "../../circles/03-gluttony/apparatus/linen-motion.js";
import { ChapelPerformance } from "../../circles/06-heresy/chapel-air/continuity.js";
import { Companion } from "./companion.js";
import { reopenWorkshops } from "./workshops.js";
import { restoreDeposition } from "../../circles/05-wrath/apparatus/deposition.js";
import { restoreFan, surveyRest } from "../../circles/06-heresy/apparatus/survey-state.js";
import { Drama } from "../drama/drama.js";
import { restoreJourney } from "./checkpoint.js";
import { onFoot,takeLanding } from "./landing.js";
import { Hands } from "../input/hands.js";
import { openCall,takeBell } from "./house-call.js";
import { Interaction } from "../input/interaction.js";
import { keyInput } from "../input/keyboard.js";
import { advanceObservation } from "./observations.js";
import { Playtest } from "../playtest/playtest.js";
import { feelCrossing } from "./threshold-reading.js";
import { Rooms } from "./rooms.js";
import { journeyRecord } from "./record.js";
import { houseLine } from "./script.js";
import { ROOM, Trail } from "./trail.js";
import { waterCues } from "./water.js";
import { frame, stepWorld, traverse } from "./world-frame.js";

function reopenRooms(rooms,saved,findings) {
  const status=restoreJourney(rooms,saved,findings);
  rooms.restorePastPress(status.legacyBefore);
  return status;
}

class Journey {
  constructor(wasm, saved, notify, width) {
    this.wasm = wasm;
    this.notify = notify;
    this.rooms = new Rooms(wasm);
    this.findings = new Set();
    const status = reopenRooms(this.rooms,saved,this.findings);
    const restored = status.started ? saved : null;
    const history=restored??{};
    this.chapelPerformance=new ChapelPerformance(this.rooms.known.has(36)?history.chapelPerformance:null);
    this.workshops=reopenWorkshops(wasm,restored,this.frontier(),status);
    Object.assign(this,this.workshops);
    this.kitchenExtinguished = this.findings.has(61) || Boolean(this.rooms.retainedMeter(61, 8));
    this.promptDocked=this.kitchenExtinguished || Boolean(this.rooms.retainedMeter(61,9));
    restoreDeposition(wasm, restored, this.findings);
    restoreFan(wasm, restored, this.findings);
    this.started = status.started;
    this.houseCall=openCall(wasm,this.started,history.houseCall);
    this.legacyBefore = status.legacyBefore;
    wasm.bridge_previous_passage?.(Number(status.legacyBefore>27));
    wasm.ferry_previous_passage?.(Number(status.legacyBefore>28));
    const prior = status.started ? [...this.rooms.known, ...this.findings] : [];
    this.evidence = new Playtest(history.playtest, prior);
    wasm.surface_reset();
    this.trail = new Trail(wasm,status,this.frontier(),history.posture?.support,width);
    this.trail.travelPace=pace=>this.lastshirt.pace(pace);
    this.trail.restorePosture(history.posture, status.position);
    this.drama = new Drama(history.drama, this.trail.x, this.trail.frontier, wasm);
    this.drama.limit(this);
    this.guide = new Companion(wasm, this.trail, history.guide);
    this.trail.browsing = history.browsing === true && this.trail.x === status.position;
    this.rooms.visit(this.scene);

    this.millPinch=this.rooms.retainedMeter(15,41);
    this.wet = waterCues(wasm);
    this.feastLinen=new FeastLinen(wasm);
    this.input = new Interaction(wasm, this);
    this.input.room = this.scene;
    this.hands = new Hands(this);
    this.narrative = this.drama.resume(this.scene, this.kitchenExtinguished) || houseLine(this);
    this.cueAge = 0;
    this.continueFrom = null;
    this.requestedCrossing=null;
    this.landingWalk=null;
    this.checkpointDelay = 0;
    this.lastCheckpoint = JSON.stringify(this.save());
  }

  get floorY() {
    return this.trail.feet;
  }
  get scene() {
    return this.trail.scene;
  }
  get solved() { return this.findings.has(this.scene); }
  get walkTarget() { return this.trail.target; }

  frontier() {
    let i = 0;
    while (this.findings.has(i)) i += 1;
    return i;
  }

  line(text) {
    if (!text || text === this.narrative) return;
    this.drama.last = null;
    this.narrative = text;
    this.cueAge = 0;
    this.notify({ type: "line", text });
  }

  store() {
    const signature = JSON.stringify(this.save());
    if (signature === this.lastCheckpoint) return;
    this.lastCheckpoint = signature;
    this.notify({ type: "save" });
  }

  save() {
    return journeyRecord(this);
  }

  start() {
    if (this.started) return false;
    this.started = true;
    // Frame Mara, the lead and its cradle together before the first touch.
    this.trail.camera = this.trail.insideCamera(this.trail.x + 125);
    this.evidence.input();
    this.notify({ type: "line", text: this.narrative });
    this.store();
    return true;
  }

  interruptWalk() {
    this.landingWalk=null;
    this.requestedCrossing=null;
    this.hands?.stopWater?.();
    this.continueFrom = null;
    this.trail.stop();
  }
  walk(x, y) {
    if(this.drama.boards?.depart(this,x,y))return;
    this.requestedCrossing=null;
    this.hands?.stopWater?.();
    this.drama.cancel(this);
    this.continueFrom = null;
    this.landingWalk=null;
    if(!onFoot(this,x,y))this.trail.walk(x, y);
  }
  atThreshold(x,y) {
    if(x<=this.trail.gate || this.trail.gate>=this.trail.routeEnd)return false;
    if(onFoot(this,x,y))return true;
    const at=this.trail.gate;
    this.walk(at-13);
    this.requestedCrossing={at,age:0,spoke:false,lookX:x,lookY:y};
    return true;
  }
  panKey(key) {
    const dx = { "Shift+ArrowLeft": -1, "Shift+ArrowRight": 1 }[key];
    if (!dx) return false;
    this.interruptWalk();
    this.trail.pan(this.trail.camera + dx * this.trail.width * 0.34);
    return true;
  }
  advance() {
    if (!this.solved) return false;
    const stand = surveyRest(this.scene,this.wasm);
    if (stand) {
      this.walk(this.scene*ROOM+stand[0]);
      this.line(stand[1]);
      return true;
    }
    const mark = this.drama.nextAtEdge(this);
    if (mark) {
      this.walk(this.scene * ROOM + mark.x - 25);
      this.line(mark.label + ".");
      return true;
    }
    if (this.scene + 1 >= this.rooms.count) return false;
    const next=(this.scene+1)*ROOM+248;
    if (next>this.trail.gate) return this.atThreshold(next);
    this.walk(next);
    return true;
  }

  checkSolved(index = this.input.room) {
    if (this.findings.has(index) || !this.wasm.meter(3)) return false;
    this.evidence.found(index);
    this.findings.add(index);
    this.rooms.known.add(index);
    this.trail.frontier = this.frontier();
    this.drama.limit(this);
    const exit=Math.min((index+1)*ROOM,this.trail.routeEnd);
    if (this.trail.gate>=exit) this.evidence.solved(index);
    if (this.scene === index || this.input.room === index) {
      this.line(houseLine(this,index));
      this.continueFrom = index;
      this.cueAge = 0;
    }
    this.store();
    return true;
  }

  tick(elapsed) {
    if (!Number.isFinite(elapsed) || elapsed <= 0) return;
    const dt = Math.min(0.1, elapsed);
    this.drama.ensemble.tick(dt);
    this.evidence.sample(this);
    if (this.started && !takeBell(this,dt)) traverse(this, dt);
    stepWorld(this, dt);
    if (!this.started) return;
    takeLanding(this);
    feelCrossing(this,dt);
    advanceObservation(this, dt);
    this.checkpointDelay += dt;
    if (this.checkpointDelay >= 2) {
      this.checkpointDelay = 0;
      this.store();
    }
  }

  playtest() { return this.evidence.report(); }
  setVisibility(visible) { this.evidence.visibility(visible); }
  snapshot(viewWidth) {
    return frame(this, viewWidth);
  }
  down(x, y, radius, screenX) {
    return this.hands.down(x, y, radius,screenX);
  }
  move(x, y,screenX) {
    return this.hands.move(x, y,screenX);
  }
  up(x, y,screenX) {
    return this.hands.up(x, y,screenX);
  }
  cancel() {
    this.hands.cancel();
  }
  key(key) {
    if (key === "Escape" && this.hands.stopWater?.(true)) return true;
    this.evidence.input();
    this.rooms.select(this.input.room);
    return keyInput(this.input, key);
  }
}

export function createJourney(wasm, saved, notify, width=960) {
  return new Journey(wasm, saved, notify, width);
}
