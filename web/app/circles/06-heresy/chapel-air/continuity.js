import { custodian } from "../../../scenery/practicals/prompt/custody.js";
import { lineSeconds } from "../chapel-stock/recital.js";

function restoredCap(cap){
  if(!cap || !Number.isFinite(cap.phase) || cap.phase<=0 || cap.phase>1)return null;
  if((cap.windward!==1 && cap.windward!==-1) || typeof cap.sheltering!=="boolean")return null;
  return {phase:cap.phase,windward:cap.windward,sheltering:cap.sheltering};
}

function followsGuide(j){
  const owner=j.drama.memory.gifts.get("hat")??"silvio";
  return owner==="silvio" && !j.promptDocked && custodian(j.drama)==="silvio" && j.guide.room(j)===36;
}

export class ChapelPerformance {
  constructor(saved){
    const cursor=saved?.version===1?saved.line:undefined;
    this.offset=Number.isFinite(cursor) && cursor>=0 && cursor<lineSeconds?cursor:0;
    this.windCap=saved?.version===1?restoredCap(saved.cap):null;
  }
  record(j){
    if(!j.started || !j.rooms.known.has(36))return null;
    if(j.scene!==36 && !j.trail.visible().includes(36))return null;
    const line=j.presentation?.reducedMotion?0:(this.offset+(j.presentation?.time??0))%lineSeconds;
    const cap=this.windCap && followsGuide(j)?{...this.windCap}:null;
    return {version:1,line,cap};
  }
}
