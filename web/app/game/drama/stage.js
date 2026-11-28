import { layShoes } from "../../cast/costume/shoes/sill.js";
import { wrist } from "../../cast/ensemble/movement.js";
import { aftermath } from "./repertory.js";
import { cabinetBearer } from "../../cast/ensemble/cabinet.js";

export function ground(spans, worldX) {
  const span = spans.find((s) => s.kind !== 3 && s.kind !== 5 && worldX >= s.left && worldX < s.right);
  if (!span) return 423;
  if (span.kind === 4) return span.waterline + 26;
  const t = (worldX - span.left) / Math.max(1, span.right - span.left);
  return span.y0 + t * (span.y1 - span.y0);
}

function person(role, local, cast, area, ensemble) {
  const other = Object.values(cast).filter((x) => x !== local);
  const facing = Math.sign(other.reduce((a, b) => a + b, 0) / Math.max(1, other.length) - local) || 1;
  const feetY = ground(area.terrain, area.origin + local);
  const scale = role === "child" ? 0.80 : 1.1;
  const reachY = role === "sill" ? feetY - 33 : feetY - 38 * scale;
  const regular=ensemble?.body(area,role,local,scale,facing);
  let body=regular;
  if(role==="child" && area.rackReader)body=area.rackReader.pose(area,regular);
  if(role==="carter" && area.cabinet)body=cabinetBearer(area,scale,regular);
  const p={role,x:local,feetY,facing,scale,reachY,touchX:local+facing*13,active:false,pose:"wait",body};
  if(body){
    const hand=wrist(body);
    Object.assign(p,{x:body.x,feetY:body.y,facing:body.facing,touchX:hand.x,reachY:hand.y});
  }
  return p;
}

function current(play, choices, flags) {
  const list = play.beats[choices.length];
  if (list) return list;
  const last = play.beats.at(-1)[choices.at(-1)];
  return [{ ...last, label: "Return to the " + last.object, line: aftermath(play, flags), revisit: true }];
}

function possessions(play, choices, residents, owners) {
  const props = new Map();
  for (const [index, choice] of choices.entries()) {
    const beat = play.beats[index][choice];
    const holder = residents.find((p) => p.role === beat.give);
    if (holder && owners.get(beat.object) === holder.role) {
      props.set(beat.object, { kind: beat.object, owner: holder.role, x: holder.touchX, y: holder.reachY });
    }
  }
  return props;
}

function offers(drama,play,area,choices,residents,props) {
  const end=choices.length===play.beats.length;
  const marks = [];
  const available = !play.edge || area.passed;
  for (const [i, cue] of current(play, choices, drama.memory.flags).entries()) {
    const p = residents.find((member) => member.role === cue.role);
    if (p.role !== "sill") p.pose = end ? "settle" : "offer";
    p.active = available;
    if(drama.memory.gifts.get(cue.object)!=="mara")
      props.set(cue.object, { kind: cue.object, x: p.touchX, y: p.reachY, owner: p.role });
    if (available) marks.push({ id: play.id + "." + choices.length + "." + i,
      palmSide:p.role==="sill"?0:Math.sign(p.touchX-p.x),
      label: cue.label, x: p.touchX, y: p.reachY, option: i, role: cue.role, focused: false });
  }
  return marks;
}
export function stageFor(drama, play, area) {
  const choices = drama.book.get(play.scene) ?? [];
  const end = choices.length === play.beats.length;
  const residents = Object.entries(play.cast).map(([role, local]) => person(role, local, play.cast, area, drama.ensemble));
  const props = possessions(play, choices, residents, drama.memory.gifts);
  const marks=offers(drama,play,area,choices,residents,props);
  const residentSilvio = residents.some((person) => person.role === "silvio");
  return layShoes({ episode:play.id, performed:choices.length, choices:choices.slice(), suppressGuide: residentSilvio || play.id === "square", keepTableau: area.scene === 0, players: residents, objects: [...props.values()], marks, hasResidents: true,
    daylight: area.scene === 63 ? 1 : 0, resting: play.id === "square" && end });
}
