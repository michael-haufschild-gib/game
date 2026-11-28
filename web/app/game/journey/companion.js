import { promptHand } from "../../circles/09-treachery/breakwater/companion.js";
import { silvioAtRest } from "../../circles/06-heresy/peepshow/acting.js";
import { REPERTORY } from "../drama/repertory.js";
import { ground } from "../drama/stage.js";
import { ROOM, bound } from "./trail.js";
import { besideRider } from "./rides.js";
import { Tread } from "../../cast/companion/tread.js";

const PROMPT_BOX = 62 * ROOM + 860;
const BURNT_BOOK = 41 * ROOM + REPERTORY.get(41).cast.silvio;
const worldMark = (scene, x) => scene * ROOM + x;
// Leave the front of the serving board and the pay desk to their workers.
const counters=new Map([[16,[635,752,605]],[23,[649,783,622]],[25,[650,778,648]]]);
function watchingCounter(j){
  const bank=j.gunwale?.guide?.(j);
  if(Number.isFinite(bank))return bank;
  const mark=counters.get(j.scene);if(!mark)return null;
  const at=j.trail.x-j.scene*ROOM;
  return at>=mark[0] && at<=mark[1]?worldMark(j.scene,mark[2]):null;
}

function entry(trail, saved) {
  if (saved?.version === 1 && Number.isFinite(saved.worldX)) return trail.reachable(saved.worldX);
  if (trail.scene === 0) return 92;
  if (trail.scene >= 63) return PROMPT_BOX;
  if (trail.scene >= 42 && trail.scene < 49) return BURNT_BOOK;
  return trail.reachable(trail.x - 90);
}

function parting(j) {
  const scene = j.scene;
  if (scene === 63 || (scene === 62 && j.findings.has(62))) return PROMPT_BOX;
  const parted = j.drama.finished(41) || j.drama.cutover > 41;
  if (parted && scene >= 42 && scene < 49) return BURNT_BOOK;
  if (parted && scene >= 49 && scene < 55) return j.trail.x - 335;
  return null;
}
function follow(j,side) {
  const scene = j.scene;
  const cast = REPERTORY.get(scene)?.cast;
  if (cast?.silvio !== undefined) return {x:worldMark(scene, cast.silvio)};
  if (scene === 34) return {x:worldMark(scene, 911)};
  const distance = (j.drama.finished(27) || j.drama.cutover > 27) ? 104 : 62;
  return {x:j.trail.x+side*distance,follow:true};
}
function destination(j,side) {
  const exchange=j.drama.exchange;
  if(exchange?.mark.role==="silvio"){
    const cast=REPERTORY.get(exchange.scene).cast;
    return {x:worldMark(exchange.scene,cast.silvio),exact:true};
  }
  const chair=j.chairlight.guide(j);
  if(chair!==null)return {x:chair,exact:true,watch:worldMark(38,650)};
  const departed=parting(j);
  const deck=departed===null?besideRider(j):null;
  if(deck)return {deck};
  const counter=watchingCounter(j);
  if(counter!==null)return {x:counter,watch:counter+63};
  return workshop(j,departed,side);
}
function workshop(j,departed,side) {
  const fixed=j.icehands?.guide(j)??j.peepshow.guide(j)??j.breakwater.guide(j);
  if(fixed!==null)return {x:fixed,exact:true};
  const heel=j.scene===27?j.wasm.bridge_heel?.():0;
  if(heel)return {x:worldMark(27,heel),exact:true};
  return departed===null?follow(j,side):{x:departed};
}

export class Companion {
  constructor(wasm, trail, saved) {
    this.wasm = wasm;
    this.tread=new Tread(saved?.tread);
    this.soleHeight = wasm.sole_height && (x=>wasm.sole_height(1,x));
    this.available = typeof wasm.guide_get === "function";
    if (this.available) wasm.guide_reset(entry(trail, saved), trail.gate);
    if (this.available && saved?.version===1 && Number.isFinite(saved.feetY) && saved.feetY>=0 && saved.feetY<=540 && saved.worldX===this.x) {
      trail.restoreBody(1,this.x,saved.feetY,saved.support);
      trail.resumePerson(1,saved,saved.feetY);
    }
  }
  get x() { return this.wasm.guide_get(0); }
  room(j) { return j.trail.sceneAt(this.x); }
  tick(j, dt) {
    if (!this.available) return;
    const side=this.tread.beside(j,this.x),mark=destination(j,side);
    if(mark.deck){
      const seat=this.tread.ride(j,this.x,mark.deck,side,dt);
      this.wasm.guide_step(dt,seat.x,seat.y,j.trail.gate);return;
    }
    let x=bound(this.tread.plan(j,this.x,mark,side,dt),42,j.trail.gate);
    let spans = j.trail.terrain(j.trail.sceneAt(x));
    const gap = spans.find((s) => s.kind === 1 && x >= s.left && x < s.right);
    if (gap && !mark.exact) {
      x=bound(this.x<x?gap.left-9:gap.right+9,42,j.trail.gate);
      spans=j.trail.terrain(j.trail.sceneAt(x));
    }
    const y = ground(spans, x);
    this.wasm.guide_step(dt, x, y, j.trail.gate);
    if(Number.isFinite(mark.watch))this.wasm.guide_watch?.(mark.watch);
  }
  at(scene, position) {
    if (!this.available) return true;
    const mode = this.wasm.guide_get(4);
    return Math.abs(this.x-worldMark(scene, position)) < 3 && ![3,4,5,6].includes(mode);
  }
  ready(exchange, drama) {
    if (exchange.mark.role !== "silvio" || drama.finished(exchange.scene)) return true;
    const x = REPERTORY.get(exchange.scene)?.cast.silvio;
    return Number.isFinite(x) && this.at(exchange.scene, x) && this.tread.feet.every(z=>z<1);
  }
  dress(j, scene, sceneState) {
    const person = sceneState.players.find((p) => p.role === "silvio");
    if (!person) return;
    if (this.at(scene,person.x) && !this.tread.feet.some(Boolean) && j.started) {
      sceneState.pinnedGuide = true;
      if(this.available)person.locomotion=this.locomotion();
      return;
    }
    sceneState.players = sceneState.players.filter((p) => p !== person);
    for (const obj of sceneState.objects) {
      if (obj.owner === "silvio") obj.owner = "stand";
    }
  }
  locomotion() {
    const field=this.wasm.guide_get;
    return {vx:field(2),vy:field(3),mode:field(4),brace:field(14),facing:field(5),anchorX:field(7),anchorY:field(8),waterline:field(9),passing:this.tread.picture(),
      localWaterline:field(19)||field(9),swimEffort:field(20),supportScene:field(11)-1,walked:field(15),soleHeight:this.soleHeight,deckLeft:field(16),deckRight:field(17),stroke:field(18)};
  }
  pose(j, room) {
    if (!this.available || !j.started || room.drama.pinnedGuide || room.scene !== this.room(j)) return null;
    const field = this.wasm.guide_get;
    const p={ x:this.x-room.origin, worldX:this.x, feetY:field(1), ...this.locomotion() };
    p.action=promptHand(room,p)??silvioAtRest(room,p);return p;
  }
  save() {
    return this.available ? { version:1, worldX:this.wasm.guide_get(12), feetY:this.wasm.guide_get(13),
      support:this.wasm.guide_get(11),facing:this.wasm.guide_get(5),grip:[5,6].includes(this.wasm.guide_get(4)),tread:this.tread.save() } : null;
  }
}
