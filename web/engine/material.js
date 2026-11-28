import { dryInFrame } from "../stage/dry-passage.js";
import { wetStage } from "../stage/places.js";
import { lightsInView,writeSources } from "../lamplight/incident.js";
export { lightsInView } from "../lamplight/incident.js";
import { flyOffset, materialOffset, projectTerrain, waterStart, worldOrigin } from "./relief.js";
import { projectPieces } from "./flypieces.js";
import { bronzeOffset,frostOffset,morningOffset,panelOffset,rainOffset,riverOffset } from "./relief.js";
import { frozenLens } from "../shades/frozen.js";
import { bellPosition } from "../stage/bell.js";
import { writeIron } from "./fire-curtain.js";
import { hearthOffset,ironOffset } from "./relief.js";
import { registerFirelight } from "../hearth/light-sheet.js";
import { mistOffset } from "./relief.js";
import { chapelOffset,ferryOffset } from "./relief.js";
import { packFerry } from "../lamplight/ferry.js";
import { writeChapel } from "../chapel-air/uniform.js";
import { writeMist } from "../breath/optics.js";

function streetDrum(rooms,base) {
  const room=rooms.find(r=>r.recess && r.morning);
  if(!room)return [0,0,0,0];
  const {seam,angle}=room.morning;
  return [room.origin+seam-base,Math.cos(angle),Math.sin(angle),1];
}

function scenery(buffer,state,base,rooms){
  buffer.set([base-(state.riverOrigin??0),Number(Boolean(state.riverField)),Number(Boolean(state.hasUpstage)),Number(Boolean(state.hasRecess))],riverOffset);
  if(state.riverField)buffer.set(state.riverField,riverOffset+4);
  const gallery=rooms.find(r=>r.rainBank);
  if(gallery){
    const [x,y,w,h]=gallery.rainBank;
    buffer.set([x+gallery.origin-base,y,w,h],rainOffset);
  }else buffer.fill(0,rainOffset,rainOffset+4);
  buffer.set(state.servicePanel ?? [0,0,0,0],panelOffset);
  frozenLens(buffer,rooms,frostOffset,base);
  const bell=rooms.some(room=>room.scene===0);
  const turn=state.houseCall?.shell??0;
  buffer.set(bell?[bellPosition.x-base,bellPosition.y,Math.cos(turn),Math.sin(turn)]:[0,0,0,0],bronzeOffset);
  buffer.set(streetDrum(rooms,base),morningOffset);
}

export function uniformData(buffer, view, state, wave, setting) {
  const base = view.center - 480;
  const rooms=state.locations??[state];
  buffer.set([480 - view.w / 2, view.y, view.w, view.h]);
  buffer.set([state.reducedMotion ? 0 : state.time, 465 - state.water * 2, base - setting.index * 960, base - (state.surfaceOrigin ?? 0)], 4);
  const sources = lightsInView(state,base);
  writeSources(buffer,sources);
  buffer.set([Number(wetStage(setting.index)), Number(wetStage(setting.index + 1)), ...(setting.daylight ?? [0,0])],materialOffset);
  if (state.surfaceField) buffer.set(state.surfaceField, waterStart);
  else for (let row = 0; row < 24; row++) buffer.set(wave, waterStart + row * 128);
  projectTerrain(buffer,rooms,base);
  buffer.set([base,sources.length,...dryInFrame(base)],worldOrigin);
  projectPieces(buffer,flyOffset,view.center);
  scenery(buffer,state,base,rooms);
  writeIron(buffer,ironOffset,sources[0]?.curtains??[],sources);
  registerFirelight(buffer,hearthOffset,state.firePrints);
  writeMist(buffer,mistOffset,state.mist,base);
  writeChapel(buffer,chapelOffset,rooms,sources,base);
  packFerry(buffer,ferryOffset,sources);
  return sources;
}
