import { REPERTORY } from "../../../game/drama/repertory.js";

const book=41;
function transfer(drama,room,object) {
  const turn=drama.exchange;
  if(turn?.scene!==book || room.scene!==book || turn.item!=="lamp")return null;
  if(object?.owner==="mara")return {x:object.x,y:object.y};
  return null;
}
function bookRest(room) {
  if(room.scene!==book)return null;
  const sill=room.drama.players.find(p=>p.role==="sill");
  return sill?{x:sill.touchX,y:sill.reachY}:null;
}

export function custodian(drama) {
  if(drama.parcel?.item==="lamp" || drama.cutover>book)return "mara";
  const turns=drama.book.get(book)?.length ?? 0;
  if(turns===2)return "sill";
  return turns===REPERTORY.get(book).beats.length?"mara":"silvio";
}
// The candle belongs to one hand or physical support at any point in the
// story, including when the camera can see the people on both sides of a join.
export function placePromptLight(j,room) {
  const items=room.drama.objects,offered=items.find(p=>p.kind==="lamp");
  if(offered)room.drama.objects=items.filter(p=>p.kind!=="lamp");
  if(!j.started || j.promptDocked)return;
  const drama=j.drama;
  room.promptAt=transfer(drama,room,offered);
  if(room.promptAt)return;
  const owner=custodian(drama);
  if(owner==="sill"){room.promptAt=bookRest(room);return;}
  if(owner==="mara")room.promptBearer=room.showMara?"mara":null;
  else if(room.companion || room.drama.pinnedGuide)room.promptBearer="silvio";
}
