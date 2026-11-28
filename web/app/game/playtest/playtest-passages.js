import { ROOM } from "../journey/trail.js";

function gates(workshops) {
  const closed=new Map();
  for(const [name,work] of Object.entries(workshops)){
    const stop=work.gate?.();
    if(Number.isFinite(stop))closed.set(name,stop);
  }
  return closed;
}

function elapsed(row) {
  return Math.round(row.investigationMs+row.handlingMs);
}

export class Passages {
  constructor(){this.historical=new Set();}

  open(scene) {
    const j=this.journey;
    if(!j)return true;
    return j.findings.has(scene) && j.trail.gate>=Math.min((scene+1)*ROOM,j.trail.routeEnd);
  }

  inherit(j,book) {
    for(const scene of j.findings)if(scene<63 && this.open(scene))this.historical.add(scene);
    if(j.drama.finished(63))this.historical.add(63);
    for(const row of book.rows.values())this.restore(row);
  }

  advance(j,book,next) {
    for(const [key,stop] of this.previous){
      if((next.get(key)??Infinity)>stop)book.storyPassage(Math.floor(stop/ROOM),key);
    }
    for(const scene of j.findings){
      if(scene<63 && !this.historical.has(scene) && this.open(scene))book.solved(scene);
    }
  }

  update(j,book) {
    const next=gates(j.workshops);
    this.journey=j;
    if(this.previous)this.advance(j,book,next);
    else this.inherit(j,book);
    this.previous=next;
  }

  restore(row) {
    if(row.firstSolveMs===null && this.historical.has(row.scene))row.passedBeforeTiming=true;
  }

  finish(row) {
    if(row.passedBeforeTiming || row.firstSolveMs!==null)return false;
    if(row.scene<63 && !this.open(row.scene))return false;
    row.firstSolveMs=elapsed(row);
    return true;
  }
}
