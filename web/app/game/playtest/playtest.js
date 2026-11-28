import { Passages } from "./playtest-passages.js";
// All counters stay in the local playthrough. The clock is monotonic and is
// independent of simulation speed, render throttling and the operating system clock.
const IDLE_MS = 90_000;
const MAX_ROOMS = 64;
const FIELDS = ["investigationMs","handlingMs","revisitMs","placements","inspections","storyActions","visits"];
const bounded = (n) => Number.isFinite(n) ? Math.min(86_400_000 * 365, Math.max(0,n)) : 0;
const roomId = (n) => Number.isInteger(n) && n >= 0 && n < MAX_ROOMS;
const pageVisible = () => typeof document === "undefined" || document.visibilityState !== "hidden";

function area(scene, partial = false) {
  return {scene, partial, investigationMs:0, handlingMs:0, revisitMs:0, placements:0, inspections:0,
    storyActions:0, storyActionsPartial:partial, storyPassages:[], passedBeforeTiming:false, visits:0,
    firstInteractionMs:null, firstEvidenceMs:null, firstSolveMs:null, clues:[]};
}
function strings(value){
  if(!Array.isArray(value))return [];
  return [...new Set(value.filter(s=>typeof s==="string" && s.length<=48))].slice(0,16);
}
function readArea(saved,version) {
  const row = area(saved.scene, saved.partial === true);
  for (const key of FIELDS) row[key] = bounded(saved[key]);
  for (const key of ["firstInteractionMs","firstEvidenceMs","firstSolveMs"]) {
    if (Number.isFinite(saved[key])) row[key] = bounded(saved[key]);
  }
  row.clues=strings(saved.clues);
  row.passedBeforeTiming=saved.passedBeforeTiming===true && row.firstSolveMs===null;
  row.storyActionsPartial=row.partial || version===1 || saved.storyActionsPartial===true;
  row.storyPassages=strings(saved.storyPassages);
  return row;
}
function snapshot(row) {
  const copy = {...row, clues:[...row.clues],storyPassages:[...row.storyPassages]};
  for (const key of FIELDS) copy[key] = Math.round(copy[key]);
  return copy;
}

export class Playtest {
  constructor(raw, priorRooms, clock = performance) {
    this.clock = clock;
    this.clockAt = clock.now();
    this.inputAt = -Infinity;
    this.visible = pageVisible();
    this.rows = new Map();
    this.prior = new Set(priorRooms);
    this.passages=new Passages();
    this.scene = null;
    this.firstReadingMs=null;
    if (![1,2].includes(raw?.version) || !Array.isArray(raw.rooms)) return;
    for (const value of raw.rooms.slice(0,MAX_ROOMS)) {
      if (roomId(value?.scene)) this.rows.set(value.scene, readArea(value,raw.version));
    }
    const reading=raw.firstReadingMs;
    if(this.getReadingReached() && Number.isSafeInteger(reading) && reading>=0 && reading<=this.totalAttended()) {
      this.firstReadingMs=reading;
    }
  }
  get(scene) {
    if (!this.rows.has(scene)){
      const row=area(scene,this.prior.has(scene));
      this.passages.restore(row);
      this.rows.set(scene,row);
    }
    return this.rows.get(scene);
  }
  passageChanged(j){this.passages.update(j,this);}
  storyPassage(scene,key) {
    const row=this.get(scene);
    if(row.storyPassages.includes(key))return;
    row.storyPassages.push(key);
    this.record(scene,"storyActions");
  }
  visibility(visible) {
    this.clockAt = this.clock.now();
    this.visible = visible;
    this.inputAt = -Infinity;
  }
  input() {
    if (!this.visible || !pageVisible()) return;
    const now = this.clock.now();
    if (now - this.inputAt >= IDLE_MS) this.clockAt = now;
    this.inputAt = now;
  }
  sample(j) {
    const now = this.clock.now();
    const start = this.clockAt;
    this.clockAt = now;
    if (!this.visible || !pageVisible() || !j.started) return;
    if (this.scene !== j.scene) {
      this.scene = j.scene;
      this.get(j.scene).visits += 1;
    }
    const delta = Math.max(0, Math.min(now, this.inputAt + IDLE_MS) - start);
    if (!delta) return;
    const row = this.get(j.scene);
    if (row.firstSolveMs !== null || row.passedBeforeTiming) row.revisitMs += delta;
    else if (j.input.action || j.drama.exchange) row.handlingMs += delta;
    else row.investigationMs += delta;
  }
  record(scene, field) {
    const row = this.get(scene);
    row[field] += 1;
    row.firstInteractionMs ??= Math.round(row.investigationMs + row.handlingMs);
  }
  clue(scene, id) {
    const row = this.get(scene);
    if (!row.clues.includes(id) && row.clues.length < 16) row.clues.push(id);
  }
  found(scene) {
    const row = this.get(scene);
    row.firstEvidenceMs ??= Math.round(row.investigationMs + row.handlingMs);
  }
  solved(scene) {
    const row = this.get(scene);
    if(!this.passages.finish(row))return;
    if(scene===63 && this.getReadingReached())this.firstReadingMs ??= this.totalAttended();
  }
  getReadingReached() {
    const start=this.rows.get(0),ending=this.rows.get(63);
    return Boolean(start && !start.partial && ending && ending.firstSolveMs!==null);
  }
  totalAttended() {
    let total=0;
    for(const row of this.rows.values()){
      total+=Math.round(row.investigationMs)+Math.round(row.handlingMs)+Math.round(row.revisitMs);
    }
    return total;
  }
  save() {
    return {version:2, firstReadingMs:this.firstReadingMs, rooms:[...this.rows.values()].sort((a,b) => a.scene-b.scene).map(snapshot)};
  }
  report() {
    const { rooms } = this.save();
    const total = (key) => rooms.reduce((sum,row) => sum+row[key],0);
    return {version:2, idleCutoffSeconds:IDLE_MS/1000, rooms, attendedMs:this.totalAttended(),firstReadingMs:this.firstReadingMs, investigationMs:total("investigationMs"),
      handlingMs:total("handlingMs"), revisitMs:total("revisitMs"),
      firstPassObservedMs:total("investigationMs")+total("handlingMs"),
      observedFromOpening:rooms.some((r)=>r.scene===0 && !r.partial),
      reachesFinalReading:this.passages.historical.has(63) || rooms.some((r)=>r.scene===63 && (r.firstSolveMs !== null || r.passedBeforeTiming))};
  }
}
