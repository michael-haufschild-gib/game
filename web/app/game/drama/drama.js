import { workshopGate } from "../journey/workshops.js";
import { chairTestimony } from "../../circles/06-heresy/chairlight/testimony.js";
import { restoreVisits, returned, returningMark } from "./encores.js";
import { delivered } from "./echoes.js";
import { detailOnReturn, followGift, rememberExchange, visibleGift } from "./handoffs.js";
import { awaitingParcel, collectParcel, nextRecipient, recoverParcel } from "./relay.js";
import { dressLasts } from "../../cast/costume/shoes/court.js";
import { ownShoeMark,shoeGesture,shoeMoment,turnedFoot } from "../../cast/costume/shoes/sole.js";
import { registerLeaf } from "../../circles/09-treachery/signing/stage.js";
import { BoardEnds } from "../../circles/07-violence/boardends/company.js";
import { leafTurn } from "../../circles/09-treachery/signing/turn.js";
import { Exchange,readAtHand } from "./contact.js";
import { COLD_SPOON, leaveColdSpoon } from "./cold-spoon.js";
import { Household } from "../../arcs/andri/household.js";
import { meet } from "../../cast/ensemble/meeting.js";
import { Ensemble } from "../../cast/ensemble/director.js";
import { Chorus } from "../../arcs/chorus/chorus.js";
import { aftermath, remembered, REPERTORY, restoreBook,storyThreshold } from "./repertory.js";
import { dressBreadWicket,listenAtWicket } from "../../circles/03-gluttony/breadlinecast/listen.js";
import { stageFor } from "./stage.js";
import { followMeeting,meetingFrame } from "./framing.js";
import { holdForWitness, sightedPlay } from "./optical-witness.js";

const WIDTH = 960;
const EMPTY_STAGE = { players: [], marks: [], objects: [], hasResidents: false, daylight: 0, resting: false };

function recentLine(drama, play, choices) {
  const last = drama.last;
  if (!choices.length || last?.scene !== play.scene) return "";
  if (last.encore && drama.visits.has(last.encore)) return returned(last.encore).line;
  if (last.revisit) return aftermath(play, drama.memory.flags);
  const i = choices.length - 1;
  return delivered(play, i, play.beats[i][choices.at(-1)], drama.memory.flags);
}

export class Drama {
  constructor(data, position, frontier, wasm) {
    this.wasm = wasm;
    this.ensemble = new Ensemble();
    this.household = new Household(wasm, data?.family, frontier);
    this.chorus = new Chorus(wasm,data?.chorus,frontier);
    this.book = restoreBook(data);
    this.boards=new BoardEnds(wasm,data?.boardEnds);
    this.parcel=recoverParcel(data?.parcel,this.book,frontier);
    this.visits = restoreVisits(data?.visits);
    this.memory = remembered(this.book);
    this.cutover=storyThreshold(data,position,frontier);
    this.last = Number.isInteger(data?.last?.scene) ? data.last : null;
    this.exchange = null;
    this.pointer = null;
  }
  save() {
    return { version: 1, boardEnds:this.boards.save(), cutover: this.cutover, last: this.last, parcel:this.parcel&&{scene:this.parcel.scene,count:this.parcel.count,option:this.parcel.option}, visits: [...this.visits], family: this.household.save(),
      chorus:this.chorus.save(), scenes: [...this.book].map(([scene, choices]) => ({ scene, choices: [...choices] })) };
  }
  resume(scene, extinguished) {
    const hearing = this.household.publicLine(scene,this.last) || this.chorus.square(scene,this.last);
    if (hearing) return hearing;
    if (scene === 58 && extinguished && this.last?.cold) return COLD_SPOON;
    const play = this.play(scene);
    if (!play) return "";
    const choices = this.book.get(scene) ?? [];
    if (play.id === "square" && choices.length === play.beats.length) return play.close;
    return recentLine(this, play, choices);
  }
  finished(scene) {
    const episode = REPERTORY.get(scene);
    return Boolean(episode && this.book.get(scene)?.length === episode.beats.length);
  }
  play(scene) {
    return chairTestimony(sightedPlay(REPERTORY.get(scene), this.wasm),this.wasm);
  }
  edge(facts) {
    for (const [scene, play] of REPERTORY) {
      if ((!play.edge && play.id !== "shoes") || scene < this.cutover || !facts.has(scene)) continue;
      if ((this.book.get(scene)?.length ?? 0) < play.beats.length) return scene;
    }
    return null;
  }
  stage(j, scene) {
    const play = this.play(scene);
    if (!play) {
      const stage = { ...EMPTY_STAGE, objects: [] };
      dressBreadWicket(j,scene,stage);
      visibleGift(j, stage, scene);
      return this.boards.dress(j,scene,registerLeaf(j,scene,this.occupants(stage,scene)));
    }
    const area = { scene, origin: scene * WIDTH, terrain: j.trail.terrain(scene), passed: j.findings.has(scene),cast:play.cast };
    if(scene===23)area.cabinet={lift:j.rooms.retainedMeter(scene,2),load:j.rooms.retainedMeter(scene,9)};
    area.rackReader=j.backcourt?.reader;
    const state = stageFor(this, play, area);
    dressLasts(state,this.exchange);
    ownShoeMark(state,j);
    state.turnedFoot=turnedFoot(this,scene);
    if (play.id === "pins" && j.kitchenExtinguished) leaveColdSpoon(state);
    state.barrier = this.edge(j.findings) === scene && scene !== 62;
    detailOnReturn(state, this.memory, play);
    returningMark(this, play, state);
    awaitingParcel(this,state,scene);
    visibleGift(j, state, scene);
    followGift(j, scene, state);
    j.guide.dress(j, scene, state);
    holdForWitness(this.wasm, scene, this.book.get(scene), state);
    j.paperorchestra.dress(j,scene,state);
    this.boards.dress(j,scene,registerLeaf(j,scene,state));
    j.jettyvoices.block(j,scene,state);
    for (const mark of state.marks) mark.focused = j.input.focus === mark.id;
    return j.hearing.dress(scene,j.woodland.dress(scene,j.wicket.company(scene,this.occupants(state,scene))));
  }
  occupants(state,scene){
    state.ensemble=this.ensemble;
    this.chorus.decorate(state,scene);
    return this.household.stage(state,scene);
  }
  hit(j, x, y, radius) {
    const scene = j.trail.sceneAt(x);
    if (scene > j.trail.frontier) return null;
    const local = x - scene * WIDTH;
    const state=this.stage(j,scene);
    const found=j.paperorchestra.hit(j,scene,state,local,y,radius);
    const hit=found===undefined?meet(j,scene,state,local,y,radius):found;
    if(x<=j.trail.gate+27)return hit;
    const grip=hit?.mark;
    return grip?.outline && scene*WIDTH+grip.x<=j.trail.gate+27?hit:null;
  }
  down(j, x, y, radius) {
    if (j.input.selected !== -1) return false;
    const target = this.hit(j, x, y, radius);
    this.hold(target?.scene,target?.mark.role);
    if (!target) return false;
    this.pointer = { x, y, radius, target };
    j.paperorchestra.press(j,this.pointer);
    return true;
  }
  up(j, x, y) {
    const p = this.pointer;
    this.pointer = null;
    if (!p) return false;
    if(j.paperorchestra.release(j,p,x,y))return true;
    if (Math.hypot(x - p.x, y - p.y) <= Math.max(14, p.radius)) this.begin(j, p.target);
    else this.hold();
    return true;
  }
  hold(scene,role){
    this.ensemble.attend(role?scene+"/"+role:null);
  }
  begin(j, { scene, mark }) {
    this.cancel(j);
    j.interruptWalk();
    this.hold(scene,mark.role);
    j.input.room = scene;
    j.input.focus = mark.id;
    this.shoeGesture=null;
    this.exchange = this.boards.exchange(j,scene,mark) ?? j.paperorchestra.exchange(j,scene,mark)
      ?? leafTurn(j.trail,scene,mark) ?? listenAtWicket(j,scene,mark) ?? new Exchange(j.trail, scene, mark);
    this.exchange.frame=meetingFrame(j,this.exchange,this.stage(j,scene).players);
    if (!mark.cold && !mark.observation) rememberExchange(this.exchange, this.play(scene), this.book.get(scene) ?? [], this.memory);
    if(mark.relay)this.exchange.offered=true;
    j.line(mark.label + ".");
  }
  cancel(j) {
    this.hold();
    this.pointer = null;
    this.boards.interrupt(this.exchange);
    if (this.exchange) j.trail.stop();
    this.exchange = null;
  }
  speak(j, active) {
    if(readAtHand(j,active) || this.boards.commit(j,active) || j.paperorchestra.refold(j,active))return;
    j.evidence.record(active.scene, "storyActions");
    this.ensemble.thank(active.scene+"/"+active.mark.role);
    if (active.mark.cold || active.mark.encore) {this.answerAside(j, active);return;}
    const play = this.play(active.scene);
    const choices = this.book.get(active.scene) ?? [];
    const cue = play.beats[choices.length]?.[active.mark.option];
    if (cue) {this.advancePlay(j, active, play, choices, cue);return;}
    j.line(aftermath(play, this.memory.flags));
    this.last = { scene: active.scene, revisit: true };
    j.store();
  }
  // The cold spoon and a returning encore are heard without turning the play's page.
  answerAside(j, { scene, mark }) {
    if (mark.cold) {
      j.line(COLD_SPOON);
      this.last = { scene, cold: true };
    } else {
      this.visits.add(mark.encore);
      j.line(returned(mark.encore).line);
      this.last = { scene, encore: mark.encore };
    }
    j.input.focus = -1;
    j.store();
  }
  advancePlay(j, active, play, choices, cue) {
    if(active.mark.relay)this.parcel=null;
    this.book.set(play.scene, [...choices, active.mark.option]);
    this.shoeGesture=shoeGesture(play.scene,choices.length,j.trail.x);
    this.memory = remembered(this.book);
    const last = this.finished(active.scene);
    if (last && (j.findings.has(active.scene) || active.scene === 63)) j.evidence.solved(active.scene);
    j.line(delivered(play, choices.length, cue, this.memory.flags));
    this.last = { scene: active.scene, revisit: false };
    j.input.focus = -1;
    this.limit(j);
    j.store();
  }
  limit(j) {
    this.boards.bind(j);
    const i = this.edge(j.findings);
    const story=i === null ? Infinity : (i + 1) * WIDTH - 35;
    j.trail.limitStory(Math.min(story,workshopGate(j.workshops)));
    j.evidence?.passageChanged(j);
  }
  nextAtEdge(j) {
    if (this.edge(j.findings) !== j.scene) return null;
    return this.stage(j, j.scene).marks[0];
  }
  tick(j, dt) {
    this.boards.tick(j,dt);
    shoeMoment(this,j,dt);
    const active = this.exchange;
    if (!active) return;
    followMeeting(j.trail,active,dt);
    if (!j.guide.ready(active, this)) return;
    const done = active.tick(j.trail, dt);
    if (!active.applied && active.phase === "withdraw") {
      active.applied = true;
      if(!collectParcel(this,j,active))this.speak(j, active);
    }
    if (done) {
      this.exchange=null;this.hold();
      if(active.collected)nextRecipient(this,j);
      this.boards.finish(j,active);
    }
  }
}
