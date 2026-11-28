import { bridgeContact,bridgePlacement } from "../../circles/04-greed/apparatus/bridge-voices.js";
import { assayPlacement } from "../../circles/04-greed/assayer/lines.js";
import { gauzeWeights,lustObservation } from "../../circles/02-lust/apparatus/observations.js";
import { weddingContact } from "../../circles/02-lust/apparatus/wedding-lines.js";
import { workshopNote } from "./workshop-materials.js";
import { familyLine } from "../../arcs/andri/evidence.js";
import { readHorn } from "../../arcs/chorus/listening.js";
import { contactLine } from "../../arcs/chorus/lines.js";
import { wrathObservation } from "../../circles/05-wrath/apparatus/observations.js";
import { drumContact } from "../../circles/02-lust/apparatus/drum-words.js";
import { surveyObservation } from "../../circles/06-heresy/apparatus/survey-state.js";
import { fraudObservation } from "../../circles/08-fraud/apparatus/observations.js";
import { violenceObservation } from "../../circles/07-violence/apparatus/observations.js";
import { propAt, propName } from "./machine.js";
import { readingSeconds, storyLine } from "./script.js";
import { chalkContact, chalkPlacement } from "../../circles/01-limbo/chalk-reading.js";
import { gaugeContact,gaugePlacement } from "../../circles/01-limbo/gauge-reading.js";
import { stairContact, stairPlacement } from "../../circles/01-limbo/stair-reading.js";
import { lampContact } from "../../scenery/practicals/prompt/read-lamp.js";
import { usherContact,usherPlacement } from "../../circles/01-limbo/usher-reading.js";
import { followRowFloat,rowContact,rowPlacement } from "../../circles/01-limbo/row-reading.js";
import { folioContact,folioPlacement } from "../../circles/06-heresy/waterfolio/words.js";
import { breadContact,breadPlacement } from "../../circles/03-gluttony/breadrace/words.js";
import { weighingContact,weighingPlacement } from "../../circles/04-greed/weighing/words.js";
import { inkContact } from "../../circles/08-fraud/forged-ink/words.js";
import { windowContact,windowPlacement } from "../../circles/03-gluttony/grease-window/words.js";
import { plasterContact } from "../../circles/07-violence/plaster-hands/words.js";
import { witnessContact } from "../../circles/05-wrath/witness-lantern/reading.js";

const OBSERVERS = [assayPlacement,bridgePlacement,gaugePlacement,usherPlacement,rowPlacement,stairPlacement,chalkPlacement,
  lustObservation,wrathObservation,surveyObservation,folioPlacement,breadPlacement,windowPlacement,weighingPlacement,violenceObservation,fraudObservation];
const HOOKED = "The lead settles into the wicker. The other end of the line takes the weight.";
const READABLE = "A corner of oilskin breaks the surface. The usher has stopped offering the empty seat.";
const RIBBON = "A loose ribbon stirs on the lead weight. The same binding is worn into the cradle.";

const witnesses={
  2:(w,p)=>p.kind<33 && stairContact(w,p),3:(w,p)=>p.kind<33 && chalkContact(w,p),
  4:(w,p)=>p.id<9 && gaugeContact(w,p),5:(w,p)=>p.id<7 && usherContact(w,p.id),
  6:(w,p)=>rowContact(w,p.id),10:(w,p)=>p.id<2 && gauzeWeights(w),11:(w,p)=>p.id<7 && weddingContact(w,p),
  13:drumContact,15:(w,p)=>p.id<14 && breadContact(w,p),
  17:windowContact,
  21:(w,p)=>p.kind<400 && weighingContact(w,p),27:(w,p)=>p.kind<400 && bridgeContact(w,p),39:folioContact,
  34:witnessContact,43:(_,p)=>plasterContact(p),51:(w,p)=>p.kind<800 && inkContact(w,p),61:lampContact,
};
export function spokenAtContact(wasm,prop,room,journey){
  if(prop.kind===2205 || prop.kind===2206)journey.acoustics.listen(prop.kind,room);
  const staged=witnesses[room]?.(wasm,prop);
  if(staged)return staged;
  const note=workshopNote(wasm,prop.kind,room,journey);
  if(note!==undefined)return note;
  if(prop.kind===1001||prop.kind===1002)return readHorn(wasm,prop.kind,room);
  if(!prop.interactive)return "";
  if(prop.kind>=1000)return contactLine(wasm);
  if(prop.kind>=900)return familyLine(wasm);
  return "";
}
function sidePlacement(stage,prop) {
  const note=workshopNote(stage.wasm,prop.kind,stage.input.room,stage,true);
  if(note!==undefined){stage.line(note);return true;}
  if(prop.kind>=1000){stage.line(contactLine(stage.wasm));return true;}
  if (prop.kind >= 900) {
    stage.evidence.clue(stage.input.room, "family-"+stage.wasm.family_result());
    stage.line(familyLine(stage.wasm));
    if (stage.wasm.family_result() === 26) stage.drama.last = {scene:63, family:true};
    return true;
  }
  return false;
}
export function afterPlacement(stage, id) {
  const prop = propAt(stage.wasm, id);
  const lamp=lampContact(stage.wasm,prop);
  if(lamp){stage.line(lamp);return;}
  if(sidePlacement(stage,prop))return;
  if (stage.input.room === 0 && prop.kind === 0) {
    stage.line(prop.state === 2 ? HOOKED : "The lead hangs clear of the hauling line.");
  } else if (stage.input.room === 1 && prop.kind === 4 && stage.wasm.prop(1, 6)) {
    stage.line("The two posts have become one shadow. A seat still falls outside the painted row.");
  } else {
    const room = stage.input.room;
    const described = OBSERVERS.map((observe) => observe(room, stage.wasm, id, stage.input.action?.aim)).find(Boolean);
    if (described) stage.evidence.clue(room, "fitting-" + id);
    stage.line(described || propName(prop,room) + " set down.");
  }
}

// An idle observation belongs to the exact cue it follows. Inspecting anything,
// taking hold of a prop, completing the machine or leaving the room takes priority.
export function advanceObservation(stage, dt) {
  if(stage.solved || stage.input.held!==-1)return;
  if(stage.scene===6)followRowFloat(stage);
  if(stage.scene!==0)return;
  stage.cueAge += dt;
  if (stage.cueAge < readingSeconds(stage.narrative) + 1.5) return;
  if (stage.narrative === storyLine(0, false) && stage.input.focus === -1 && stage.wasm.prop(0, 4) === 0) {
    stage.evidence.clue(0, "matching-bindings");
    stage.line(RIBBON);
  } else if (stage.narrative === HOOKED && stage.wasm.prop(3, 6)) {
    stage.evidence.clue(0, "emerging-oilskin");
    stage.line(READABLE);
  }
}
