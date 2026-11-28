import { PRESS,SILL } from "./score.js";

function desk(j){
  if(!j.rooms.known.has(PRESS))return false;
  const previous=j.rooms.active;
  j.rooms.select(PRESS);
  const received=j.wasm.save(6)>0||j.wasm.meter(3)>0;
  j.rooms.select(previous);return received;
}
function earlierVisit(j,count){
  if(count!==3)return -1;
  if(desk(j)||j.scene>PRESS)return 9;
  return j.scene>SILL?8:7;
}
function fromRecord(j,raw,turns){
  const supports=[[0,1,2,3],[4,5],[5,6],[7,8,9]];
  if(raw?.version!==1 || !supports[turns]?.includes(raw.phase))return earlierVisit(j,turns);
  return turns===3 && desk(j)?9:raw.phase;
}
export function reopenEnds(j,raw){
  const turns=j.drama.book.get(SILL)?.length??0;
  const released=Number(j.findings.has(SILL));
  const p=fromRecord(j,raw,turns);
  const unknown=p<0 && turns===0 && j.drama.cutover>SILL;
  const witness=!unknown && (turns>0 || j.rooms.retainedMeter(SILL,3)>0);
  const phase=witness && p<0 && !turns?0:p;
  if(!j.wasm.boardends_restore(phase,turns,released))j.wasm.boardends_restore(-1,turns,released);
  return {witness,unknown};
}
