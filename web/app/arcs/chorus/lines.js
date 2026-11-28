const FITTINGS = [
  ["Felt beater","One tap sends a single pulse into the joined wood."],
  ["Blue earpiece","A piece of blue wool keeps the listening cup from hurting an ear."],
  ["Public horn","A soot rake touches the skin across its mouth. Each arrival leaves its own tooth."],
  ["Wool stopper","The wool deadens a pulse that would otherwise make its way back."],
  ["Short spur","The narrow spur goes to the blue earpiece."],["Coiled return","The long square tube doubles back to a hard wooden end."],
  ["Loose speaking elbow","The bent pipe has leather collars at both ends."],
  ["Trumpet joint","The wide collar fits the joint that runs up to the public horn."],
  ["Stair joint","Blue wool is caught where the listening tube descends to the lift."],
  ["Rosina’s reed","Rosina holds up her reed. “Mine’s the higher one. My husband says it wakes his bad tooth.”"],
  ["Toma’s reed","Toma sounds his low reference into his sleeve and puts it in Mara’s hand."],
  ["Stopped pipe slide","The close-fitting back of the pipe slides on a greased wooden bed. The upper and lower reeds respond at different lengths."],
  ["Lathe pickup","Rosina’s stored voice turns without her having to open her mouth."],
  ["Felt hood","The hood fits over the speech horn. Its inside is lined with three thicknesses of wool."],
  ["Lathe throat","The reed on the lathe repeats the stored part into the theatre."],
  ["Street batten","Three little hollows let the beater roll from one knock into the next."],
  ["Spring in Toma’s cuff","Toma can open this spring with one finger. When he lets go, it closes."],
  ["Coupling for the new cue","Rosina balances the coupling in her hand. “First, what did I agree to? And who was to hear it?”"],
  ["Rehearsal link","The link carries the arrangement the two singers accepted in the archive."],
  ["Parade socket","This pipe goes up the building and comes back to the big speaking trumpet."],
  ["Working socket","This socket feeds the street and the players’ return earpiece."],
  ["Rehearsal sounding board","A skin over the press frame makes it possible to hear the cue from the street."],
  ["The chorus’s downbeat","Rosina and Toma wait for a hand at the small light. Ada keeps her place in the reading."],
];
const PLACED = [
  "", "The wool comes out. Air can reach the hard end of the folded tube.",
  "The wool stops the short spur. The boards in the long return are still bare.",
  "The wool sits inside the coiled return. A returning pulse has to pass through the felt.",
  "Mara lifts the loose elbow clear. Daylight shows across the break.",
  "The outside elbow feeds the public trumpet. The little stair tube ends in air.",
  "The leather collars close around the stair joint. The blue earpiece is connected again.",
  "The wooden piston holds its place. A different length of air now lies between the reed and the stopped end.",
  "The lathe turns inside the hood. Its old speech cannot get into either horn.",
  "The keeper’s pickup is uncovered again. Rosina takes the new coupling back.",
  "The coupling is loose in Mara’s palm. Both singers have time to think.",
  "Toma puts the beater on a street batten. Rosina lays two fingers across his wrist to teach him the rest after three knocks. The keeper draws felt over the old words.",
  "Toma slips the short spring over his own cuff. “I’ll give them the line myself, if I want.” Rosina closes the old pickup. The keeper has nobody’s permission to open it again.",
  "The stagehands can see a gap where the rehearsal link should carry the cue.",
  "The long socket puts the parade horn into the line. It has always been the loudest thing in this street.",
  "The little rehearsal board is coupled to the street and the singers’ return.",
  "The felt touches the board once. The rakes wait in their beds of soot.",
  "Rosina sounds her reed once. A thin shaving across each membrane begins to move.",
  "Toma sounds the low reed. The smaller soot rake lies nearest the lift.",
];
export function chorusWords(kind){return FITTINGS[kind-1000];}
export function contactLine(wasm){return PLACED[wasm.resonance_score(2)];}
export const FINAL = [
  "", "Three wooden knocks. A window answers from each end of the street. Rosina puts the batten in a fly girl's hands; Toma goes to see if the farthest house could hear.",
  "In his present, slightly broken voice Toma sings, “Keep a light for me.” His finger comes off the spring. The answer is the sound of someone leaving a lamp on. Rosina takes his coat."
];
const LEARNT = new Map([
  [1,"One strike has put two teeth in the public rake. The second tooth is shallower and comes from the folded tube."],
  [2,"With the return in felt both rakes take a single mark. The first loud answer was the wood answering itself."],
  [4,"Toma’s low mark comes first at the blue wool. His own earpiece was beside the lift. The public horn hears him later."],
  [8,"Rosina reaches the trumpet first. The little cup beside Toma takes the return of her voice. They stood at different ends of the speaking rail."],
  [16,"The low reed fills the pipe. Toma sings, very quietly, “Keep a light for me.” The day after the lift fell he could sing it or go down. He couldn’t do them both."],
  [32,"The shorter air column rings under Rosina. “Once. Into your blue cup, when the lift goes down.” She had leave to give Toma his line back. The house never had leave to keep it."],
]);
const FAILED = new Map([
  [7,"The short rake is still. The trumpet can hear the hard end of the return."],
  [10,"The marks run together at the public end. One elbow leads to the stair; the folded return has its own mouth."],
  [12,"A small vibration passes through the skin. The note dies before it fills the stopped pipe."],
  [36,"The uncovered lathe has given Rosina’s private repeat to the whole house. Both singers stop the keeper’s hand."],
  [54,"The cue crossed the press, but the wrong mouth answered, or the wood sent a second cue back."],
]);
export function reportLine(scene,code,choice){
  if(code===11)return "The lathe turns once inside the wool. Rosina listens at both ends and hears the silence she asked for.";
  if(code===14)return choice===1?"Three knocks reach the street without a fourth. A fly girl marks the rest with her palm. The alarm is ready.":"Toma opens his spring. One note goes out; his own ear gets one return. He lets go. The girls can see whose finger gives the cue.";
  if(code===15)return FINAL[choice];
  return LEARNT.get(code)??FAILED.get(scene)??"";
}
