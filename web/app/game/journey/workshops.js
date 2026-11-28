import { Scullery } from "../../circles/03-gluttony/scullery/passage.js";
import { RecordingWalks } from "../../circles/02-lust/promptwalk/walks.js";
import { PromptBox } from "../../circles/06-heresy/peepshow/box.js";
import { ReliefSeat } from "../../circles/04-greed/reliefseat/office.js";
import { Hearing } from "../../circles/05-wrath/hearing/office.js";
import { RiverVoices } from "../../circles/05-wrath/acoustics/hearing.js";
import { CurtainCall } from "../../circles/07-violence/curtaincall/passage.js";
import { BackCourt } from "../../circles/08-fraud/backcourt/gallery.js";
import { PaperOrchestra } from "../../circles/01-limbo/paperorchestra/house.js";
import { Daylight } from "../../circles/09-treachery/daylight/passage.js";
import { Morning } from "../../circles/10-square/morning/change.js";
import { PayTube } from "../../circles/04-greed/paytube/office.js";
import { AshBoard } from "../../circles/07-violence/ashboard/shift.js";
import { Hungry } from "../../circles/03-gluttony/hungry/meal.js";
import { TwoDoors } from "../../circles/08-fraud/twodoors/office.js";
import { ChairLight } from "../../circles/06-heresy/chairlight/passage.js";
import { RoofSeam } from "../../circles/02-lust/roofseam/shift.js";
import { JettyVoices } from "../../circles/05-wrath/jettyvoices/office.js";
import { Gunwale } from "../../circles/05-wrath/gunwale/boat.js";
import { Truckle } from "../../circles/07-violence/truckle/ward.js";
import { IceHands } from "../../circles/09-treachery/icehands/shift.js";
import { WetCostumes } from "../../cast/costume/wet-costume/wardrobe.js";
import { LastShirt } from "../../circles/06-heresy/lastshirt/line.js";
import { Returns } from "../../circles/07-violence/ashwood/returns.js";
import { Breakwater } from "../../circles/09-treachery/breakwater/bay.js";
import { Supper } from "../../arcs/supper/shift.js";
import { Windwalk } from "../../circles/02-lust/windwalk/crossing.js";
import { Wicket } from "../../circles/08-fraud/wicket/office.js";
import { Understudy } from "../../circles/01-limbo/understudy/row.js";
import { Woodland } from "../../circles/07-violence/woodland/grove.js";

export function reopenWorkshops(wasm,restored,frontier,status) {
  return {
    promptwalk:new RecordingWalks(wasm,restored,frontier,status),
    peepshow:new PromptBox(wasm,restored,frontier,status),
    reliefseat:new ReliefSeat(wasm,restored,frontier,status),
    roofseam:new RoofSeam(wasm,restored,frontier),
    jettyvoices:new JettyVoices(wasm,restored,frontier),
    gunwale:new Gunwale(wasm,restored,frontier),
    truckle:new Truckle(wasm,restored,frontier),
    icehands:new IceHands(wasm,restored,frontier),
    wetCostumes:new WetCostumes(restored?.wetCostumes),
    lastshirt:new LastShirt(wasm,restored,frontier),
    hearing:new Hearing(wasm,restored,frontier,status),
    acoustics:new RiverVoices(wasm),
    curtaincall:new CurtainCall(wasm,restored,frontier,status),
    backcourt:new BackCourt(wasm,restored,frontier,status),
    paperorchestra:new PaperOrchestra(wasm,restored,frontier),
    daylight:new Daylight(wasm,restored,frontier,status),
    morning:new Morning(wasm,restored,frontier,status),
    paytube:new PayTube(wasm,restored,frontier,status),
    ashboard:new AshBoard(wasm,restored,frontier),
    hungry:new Hungry(wasm,restored,frontier),
    twoDoors:new TwoDoors(wasm,restored,frontier,status),
    chairlight:new ChairLight(wasm,restored,frontier,status),
    scullery:new Scullery(wasm,restored,frontier,status),
    ashwood:new Returns(wasm,restored,frontier),
    breakwater:new Breakwater(wasm,restored,frontier,status),
    supper:new Supper(wasm,restored,frontier),
    windwalk:new Windwalk(wasm,restored,frontier),
    wicket:new Wicket(wasm,restored,frontier,status),
    understudy:new Understudy(wasm,restored,frontier,status),
    woodland:new Woodland(wasm,restored,frontier),
  };
}

export function savedWorkshops(workshops) {
  return Object.fromEntries(Object.entries(workshops).map(([name,work])=>[name,work.save()]));
}
export function workshopGate(workshops) {
  return Math.min(...Object.values(workshops).map(work=>work.gate?.() ?? Infinity));
}
export function workshopScenery(room,workshops) {
  for(const [name,work] of Object.entries(workshops)) {
    if(work.snapshot)room[name]=work.snapshot(room.scene);
  }
}

// These pieces take their state from the just-stepped room and its wet
// surfaces. Within a tick a carrier updates before a downstream receiver.
const receiving=["windwalk","scullery","promptwalk","peepshow","reliefseat","hearing","acoustics","curtaincall",
  "backcourt","paperorchestra","daylight","morning","paytube","ashboard","hungry","twoDoors","chairlight","lastshirt","roofseam","jettyvoices","gunwale","truckle","icehands","wetCostumes"];
export function stepReceivers(j,dt){
  for(const name of receiving)j.workshops[name].tick(j,dt);
}
