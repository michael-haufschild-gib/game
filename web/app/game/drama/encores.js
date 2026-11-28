import { wrist } from "../../cast/ensemble/movement.js";
// These people change their minds after someone elsewhere has acted. Returning
// to the same person gives them the chance to speak in their own words.
const RETURNS = [
  { id:"punch", scene:2, after:6, role:"usher", object:"ticket", label:"Look inside the usher’s cuff",
    line:"He tips his cuff into Mara’s palm. A small rain of white circles. “I punched their tickets on the way in. I punched the rest myself in the morning.” He will say it now in front of the girl." },
  { id:"singer", scene:9, after:13, role:"lover", object:"ribbon", label:"Hold the quiet ribbon to the singer’s mouth",
    line:"“My name’s Rosina.” No echo. “I was paid to say I’m coming up. I never did say it to my husband. He was in the pantry with me.” Mara lets her tie off the tube." },
  { id:"spoon-tune", scene:16, after:34, role:"neri", object:"spoon", label:"Ask for the tune by tapping Neri’s spoon",
    line:"Neri recognizes the rhythm Ada gave them on the river. He sings the verse about a goat getting married. The girl hears all the words this time. Ada used to leave the last one out." },
  { id:"ledger", scene:23, after:27, role:"clerk", object:"receipt", label:"Hold the opened receipt in the clerk’s sightline",
    line:"He closes his window halfway and looks through the gap. “My brother stood in the down pan.” He writes his brother’s trade in the margin. He still refuses to put his own name there." },
  { id:"wrist", scene:37, after:41, role:"clerk", object:"book", label:"Hold the clerk’s book open at the cut",
    line:"The clerk walks his heel marks to the exact place where the letters vanish. “He didn’t choose that spot himself. I chalked it for him.” He scuffs the chalk away with his shoe." },
  { id:"fish", scene:52, after:55, role:"printer", object:"rule", label:"Turn over the cutter’s rule",
    line:"The cutter presses a little fish onto the back of his rule. He can remember the paper carrier’s house. His daughter writes beneath it with the slow hand she uses for her father’s best paper." },
];
const KEYS = new Set(RETURNS.map((r) => r.id));

export function restoreVisits(raw) {
  return new Set(Array.isArray(raw) ? raw.filter((key) => KEYS.has(key)) : []);
}

export function returningMark(drama, play, state) {
  const extra = RETURNS.find((r) => r.scene === play.scene);
  if (!extra || !drama.finished(extra.after) || !drama.finished(play.scene)) return;
  const person = state.players.find((p) => p.role === extra.role);
  person.willing = true;
  if (drama.visits.has(extra.id)) {
    const at=person.body?wrist(person.body,true):{x:person.x-3*person.facing,y:person.reachY+5};
    state.objects.push({kind:extra.object,owner:extra.role,...at});
    return;
  }
  const mark = { id:"return."+extra.id, label:extra.label, x:person.touchX, y:person.reachY,
    option:0, role:extra.role, encore:extra.id, focused:false };
  state.marks = state.marks.filter((m) => m.role !== mark.role);
  state.marks.push(mark);
  person.pose = "offer";
  state.objects.push({kind:extra.object, owner:extra.role, x:mark.x, y:mark.y});
}

export function returned(id) {
  return RETURNS.find((r) => r.id === id);
}
