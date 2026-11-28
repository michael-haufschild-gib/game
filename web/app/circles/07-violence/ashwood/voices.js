const words=[
  ["Head gate","The wheel under the floor lifts used water back to the brick tank. The only way out is through this gate."],
  ["Dividing tongue","A willow leaf hangs beside the left trough. The other has a long thread of white wool."],
  ["Nella’s nursery peg","Nella holds the floating bed steady with her hip. There is a peg by her hand."],
  ["Orso’s mangle dog","The fuller has hooked a blanket over his elbow. A short iron tooth takes the weight of the drum."],
  ["Common return hitch","Two float lines pull this fork. The empty dock has room for a single descending weight."],
  ["Water glass","A chipped mark at each lip survives the ash."],
  ["Printer’s quay window","The two return chains meet under this low window."],
  ["Cast-off horn","The polished point lets the loaded return bight run free."],
];
export const ashWords=(kind)=>words[kind-1100];

const nursery=[
  "The punt lies in the mud. Nella bends a rod. “You can roof a washhouse with these. Feel how they will take a curve.” The eye of her wicker bed is below the peg.",
  "The eye comes level. Nella holds it there while Mara sets the peg. “I could get one bed of slips down to the city. If Orso goes, I'll stay here and water his return.”",
  "The punt rides above the peg. Nella takes Mara’s hand off the green shoots. “A little less. They're alive.” The willow trough runs down from the dividing tongue.",
];
const fullery=[
  "The drum has stopped. Orso lays a blanket over it. One hem hangs five fingers lower. “The man's splint sticks out of an ordinary one.” His tooth is still above the eye.",
  "Orso bears down while Mara sets the dog. “If Nella goes, I can keep the wheel. If I go, I'd like to see that blanket on the bed.”",
  "The eye has lifted above the tooth. Orso lets the blanket swing free of the rollers. The branch with the wet wool on it is taking too much.",
];
const farewells=["","Nella goes with the willow bed. Orso hangs the long hem out of the grit and takes the return.",
  "Orso goes with the blankets. Nella ties her sleeve above the water and takes the return."];
const quay=["The gooseneck on the quay hangs empty. Two little chains disappear back into the wood.",
  "Through the window Mara sees Nella bend the first green rod over the roofless washhouse. The end springs out. She bends it in again.",
  "Through the window Mara sees Orso unroll his blanket. A wooden foot sticks out from under the ordinary hem. He turns the long side round."];

function worker(w,branch) {
  const passage=w.ashwood_read(9),hands=w.ashwood_read(8);
  if (passage) return farewells[passage];
  if (w.ashwood_read(22)===(1<<branch)) return branch?fullery[1]:nursery[1];
  if (hands & (1<<branch)) {
    return branch?"Orso keeps a hand on the dog. “My wool must keep moving, whoever goes.”":"Nella rests the peg against her palm. “Leave a little water for the shoots, whoever goes.”";
  }
  const level=w.ashwood_read(5+branch);
  return branch?fullery[level<.54?0:2]:nursery[level<.65?0:2];
}
function hitch(w) {
  const passenger=w.ashwood_read(9);
  if (passenger) return farewells[passenger];
  const hands=w.ashwood_read(8),west=w.ashwood_read(5),east=w.ashwood_read(6);
  if ((hands&1)===0) return "The bare willow rope runs back through the ash. Nella is still holding the loose nursery peg beside her bed.";
  if ((hands&2)===0) return "The loose woollen end goes back to the fuller's drum. Orso cannot catch the dog and bear down on the blanket together.";
  const fork=w.ashwood_read(11);
  if(fork===1)return "The fork has taken Nella’s punt. Orso’s wheel keeps turning. Lifting the bight over the open horn will send her out. Mara can still shift the tongue.";
  if(fork===2)return "Orso’s long blanket rides above the lip. The willow bed still has water. Lifting the bight over the open horn will send him out. Mara can still shift the tongue.";
  if (west<.32 || east<.26) return "The slack chain has fallen off its idler. Even the worker who stays must have a little water. The two glasses here follow the branches upstream.";
  if (west<1.16 && east<.95) return "Both floats pull. Neither can lift a loaded punt past the high iron lip. The tongue beside the wood of hands can favour either trade.";
  return "The idle branch is still pulling against the fork. One float must take the high lip and the other keep moving against its low wooden bearing.";
}
function glass(scene,w) {
  if (scene===42) return w.ashwood_read(13)>.03?"The lower race takes the water after the upper race. It goes on towards the wood of hands.":"The cistern holds water above the gate. Both races below it lie nearly empty.";
  if (scene===43) return "The green rod is worn level with the nursery peg. The woollen knot is lower, at the height of Orso’s dog. Both gauges follow the water out in the wood.";
  if (scene===44 || scene===45) return scene===44?"Wet bark darkens up to the real waterline. The band cut into the post stands beside the peg.":"The wheel comes up slack when the narrow race dries. The long blanket hangs over Orso’s catching tooth.";
  return hitch(w);
}
export function ashLine(scene,w,kind) {
  if (kind===1100) return glass(42,w);
  if (kind===1101) return w.ashwood_read(21)<.5?"Water strikes the willow trough harder. The wool trough still runs if the tongue leaves a gap.":"The wool trough carries the stronger stream. The nursery can keep a narrow run beside it.";
  if (kind===1102 || kind===1103) return worker(w,kind-1102);
  if (kind===1104 || kind===1107) return hitch(w);
  if (kind===1105) return glass(scene,w);
  const passenger=w.ashwood_read(9);
  if(passenger && w.ashwood_read(10)<1) {
    return w.ashwood_read(12)>49*960-255?"A moving punt is visible through the window, coming round the last bend.":"The chain under the window is moving. The punt has still to round the bend.";
  }
  return quay[passenger];
}
export function ashThreshold(j) {
  if (j.scene!==46 || !j.findings.has(46) || j.ashwood.gate()!==j.trail.gate) return "";
  return "The water-chain across the sill runs back to the common hitch. "+hitch(j.wasm);
}
