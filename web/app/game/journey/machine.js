import { WIND_MATERIALS } from "../../circles/02-lust/wind-script.js";
import { workshopWords } from "./workshop-materials.js";
import { readBreadrace } from "../../circles/03-gluttony/breadrace/state.js";
import { breadraceWords } from "../../circles/03-gluttony/breadrace/visible.js";
import { weighingWords } from "../../circles/04-greed/weighing/words.js";
import { inkWords } from "../../circles/08-fraud/forged-ink/words.js";
import { windowWords } from "../../circles/03-gluttony/grease-window/words.js";
import { plasterWords } from "../../circles/07-violence/plaster-hands/words.js";
import { witnessWords } from "../../circles/05-wrath/witness-lantern/words.js";
import { readWaterfolio } from "../../circles/06-heresy/waterfolio/state.js";
import { readChapelAir } from "../../circles/06-heresy/chapel-air/grid.js";
import { KITCHEN_MATERIALS } from "../../circles/03-gluttony/kitchen-script.js";
import { LEDGER_MATERIALS } from "../../circles/04-greed/ledger-script.js";
import { RIVER_MATERIALS } from "../../circles/05-wrath/river-script.js";
import { HERESY_MATERIALS } from "../../circles/06-heresy/apparatus/programme.js";
import { VIOLENCE_MATERIALS } from "../../circles/07-violence/apparatus/programme.js";
import { FRAUD_MATERIALS } from "../../circles/08-fraud/apparatus/programme.js";
import { TREACHERY_MATERIALS } from "../../circles/09-treachery/apparatus/programme.js";
const CHAPTER_MATERIALS = [KITCHEN_MATERIALS, LEDGER_MATERIALS, RIVER_MATERIALS, HERESY_MATERIALS, VIOLENCE_MATERIALS, FRAUD_MATERIALS, TREACHERY_MATERIALS];
const METER = [
  "progress",
  "water",
  "gate",
  "complete",
  "shadowX",
  "targetX",
  "flow",
  "feederDepth",
  "seatShadowX",
];
const FIELDS = ["kind", "x", "y", "angle", "state", "visible", "interactive", "handle"];
const evidenceWords=new Map([[15,breadraceWords],[17,windowWords],[21,weighingWords],[34,witnessWords],[43,plasterWords],[51,inkWords]]);
const WORDS = [
  ["Lead ballast", "Three old knife marks cut across its band."],
  ["Wicker cradle", "Two rope slings carry it over the sheave."],
  ["Sluice gate", "Water presses against the boards."],
  ["Oilskin register", "The copyist bound the register in oilskin."],
  ["Footlight", "The lamp runs along a horizontal rail."],
  ["Folding seat", "Its hinge has worn a crescent into the timber."],
  ["Painted seating plan", "A post is inked onto the linen."],
  ["Aisle post", "The light catches its cut edge."],
  ["Dry sandbag", "Its hem is pale with dust."],
  ["Wet sandbag", "The cloth has darkened at the bottom."],
  ["Hanging step", "A hauling line bears its weight."],
  ["Iron pawl", "The tooth faces a notch in the landing."],
  ["Crossing", "A worn tread leads onward."],
  ["Short brace", "A carpenter has chalked one end."],
  ["Long brace", "The grain runs along its full length."],
  ["Scene flat", "Its painted edge interrupts the chalk line."],
  ["Hidden door", "A hinge is sunk into the cloth."],
  ["Foot mortise", "The opening fits the foot of a stage brace."],
  ["Board hook", "Its tip curves back towards your hand."],
  ["Water diverter", "Its two lips face different channels."],
  ["Equalizing pipe", "A tide mark rings its mouth."],
  ["Boarding shelf", "It carries a boarding plank."],
  ["Tied boot", "A wet cord keeps it from drifting away."],
  ["Water gauge", "Grime covers part of the glass."],
  ["Usher’s arm", "Nail heads mark the paper joints."],
  ["Joint rod", "Its end can catch a pinhole in the usher."],
  ["Stool", "Its legs throw small shadows."],
  ["Lamp shutter", "A slit lets a little light through."],
  ["Worn latch", "The edge is polished by many hands."],
  ["Travelling bench", "Old tickets cling to the underside."],
  ["Locking pin", "The iron is polished where it passes through the timber."],
  ["Fulcrum", "The notch holds a beam under load."],
  ["Signatures", "Hands of many sizes left marks beneath the seat."],
];

export function propAt(wasm, id) {
  const result = { id };
  for (const [i, key] of FIELDS.entries()) result[key] = wasm.prop(id, i);
  result.visible = Boolean(result.visible);
  result.interactive = Boolean(result.interactive);
  return result;
}

export function propsOf(wasm) {
  return Array.from({ length: wasm.count() }, (_, id) => propAt(wasm, id));
}

export function readMachine(wasm,scene) {
  const result = {};
  for (const [id, name] of METER.entries()) result[name] = wasm.meter(id);
  if(scene===13){
    result.hammerMarks=[result.targetX,wasm.meter(20)];
    result.hammerInk=[wasm.meter(15),wasm.meter(16)];
  }
  if(scene===2)result.sackCompression=[result.flow,result.feederDepth];
  if(scene===15)result.breadrace=readBreadrace(wasm);
  if(scene===39)result.waterfolio=readWaterfolio(wasm);
  if(scene===51)result.forgedInk=inkFilm(wasm);
  if(scene===36){
    result.chapelAir=readChapelAir(wasm);
    result.chapelOpening=wasm.meter(10);
    result.chapelSpot=wasm.meter(11);
  }
  if(scene===46)result.sillWater={levels:[wasm.meter(9),wasm.meter(10)],transfer:wasm.meter(11),received:wasm.meter(12)};
  if(scene===21){
    result.roller={travel:wasm.meter(10),speed:wasm.meter(11)};
    result.weighing={drawer:wasm.meter(12),compared:Boolean(wasm.meter(13)),matched:Boolean(wasm.meter(14)),
      calibrated:Boolean(wasm.meter(15)),settled:Boolean(wasm.meter(16))};
  }
  result.complete = Boolean(result.complete);
  return result;
}

function inkFilm(w){
  return {peel:w.meter(11),tent:w.meter(12),wet:w.meter(13),pinned:Boolean(w.meter(14)),
    padWater:w.meter(15),padAtMaster:Boolean(w.meter(16)),seen:w.meter(17),padInWater:Boolean(w.meter(18))};
}

function words(kind) {
  if(kind>=900)return workshopWords(kind);
  if (kind >= 200) return [CHAPTER_MATERIALS[Math.floor(kind / 100) - 2]?.[kind % 100]];
  if (kind >= 48) return LIMBO_FITTINGS[kind-48];
  if (kind >= 33) return WIND_MATERIALS[kind - 33];
  return WORDS[kind];
}

const LIMBO_FITTINGS=[
  ["Finger eye","The pinhole passes through the last joint of the little wooden hand."],
  ["Elbow eye","A brass bush fits between the two wooden bones of the arm."],
  ["Weight eye","A short iron loop hangs beneath the beam. Another hangs at a different distance from the pivot."],
  ["Cork float","A wet cord comes from a hole in the cork. Its eye reaches above the surface."],
  ["Upper intake","The upper brass mouth leads into the sight glass."],
  ["Lower intake","The lower brass mouth stands in the tank beside the foot of the glass."],
  ["Feed valve","A worn handle slides up the feed from the canal into the pin well."],
];

function visibleWords(prop,scene){
  return evidenceWords.get(scene)?.(prop) || words(prop.kind);
}
export function propName(prop,scene) {
  return visibleWords(prop,scene)?.[0] ?? "Stage fitting";
}

export function describe(prop,scene) {
  if(prop.kind===1022&&prop.state===2&&!prop.interactive)return "Toma has lowered his hand. The spring stays shut. The lamp is still burning on the step.";
  if (prop.kind === 3 && prop.interactive) return "The register has risen within reach. Open it.";
  if (prop.kind === 5 && prop.interactive) return "The seat falls beyond the painted row. Its hinge is free.";
  const [name="Stage fitting",clue="Its edges catch the working light."]=visibleWords(prop,scene)??[];
  return name + ". " + clue;
}
