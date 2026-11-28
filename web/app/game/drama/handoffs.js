const WIDTH = 960;

export function rememberExchange(turn, play, choices, memory) {
  const cue = play.beats[choices.length]?.[turn.mark.option];
  if (!cue) return;
  turn.item = cue.object;
  turn.destination = cue.give;
  turn.offered = memory.gifts.get(cue.object) === "mara";
}

function belt(j, origin) {
  return { x: j.trail.x - origin - 3 * j.trail.facing, y: j.floorY - 34 };
}

function inTransit(turn){
  if(turn.phase!=="withdraw")return turn.offered;
  return turn.destination==="mara"||turn.collected||(turn.offered&&!turn.destination);
}
export function followGift(j, scene, stage) {
  const turn = j.drama.exchange;
  if(!turn?.item || turn.scene!==scene || !inTransit(turn))return;
  const pos=belt(j,scene*WIDTH);
  const pose = turn.pose(j.trail);
  const to = turn.phase==="withdraw" ? 1-turn.progress : turn.progress;
  const phase = turn.phase === "approach" ? 0 : to;
  const x = pos.x + (pose.handWorldX - scene * WIDTH - pos.x) * phase;
  const y = pos.y + (pose.handY - pos.y) * phase;
  stage.objects = stage.objects.filter((o) => o.kind !== turn.item);
  stage.objects.push({ kind: turn.item, owner: "mara", x, y });
}

const DETAILS = new Map([
  ["seat", [["low-note", "bassoon"], ["left-hand", "fiddler"]]],
  ["orchestra", [["trousers", "trousers"]]], ["spoon", [["felt-stitch", "towel"]]],
  ["wage", [["heard-address", "address"]]], ["boards", [["girl-read", "paired"]]],
  ["trim", [["rest", "page"]]],
]);
export function detailOnReturn(state, memory, play) {
  state.extra = DETAILS.get(play.id)?.find(([flag]) => memory.flags.has(flag))?.[1];
}

export function visibleGift(j, state, scene) {
  const room = j.drama;
  const owner = room.memory.gifts;
  if (j.scene !== scene || j.drama.exchange) return;
  const pending=room.parcel;
  if(pending){state.objects.push({kind:pending.item,owner:"mara",...belt(j,scene*WIDTH)});return;}
  const tucked=room.finished(0);
  const last = [...owner].filter(([item,role]) => role === "mara" && item!=="lamp" && !(tucked && item==="packing")).at(-1);
  if (!last || state.objects.some((obj) => obj.kind === last[0])) return;
  state.objects.push({ kind: last[0], owner: "mara", ...belt(j, scene * WIDTH) });
}
