import { Scullery } from "../scullery/passage.js";
import { RecordingWalks } from "../promptwalk/walks.js";
import { PromptBox } from "../peepshow/box.js";
import { ReliefSeat } from "../reliefseat/office.js";
import { Hearing } from "../hearing/office.js";
import { RiverVoices } from "../acoustics/hearing.js";
import { CurtainCall } from "../curtaincall/passage.js";
import { BackCourt } from "../backcourt/gallery.js";
import { PaperOrchestra } from "../paperorchestra/house.js";
import { Daylight } from "../daylight/passage.js";
import { Morning } from "../morning/change.js";
import { PayTube } from "../paytube/office.js";
import { AshBoard } from "../ashboard/shift.js";
import { Hungry } from "../hungry/meal.js";
import { TwoDoors } from "../twodoors/office.js";
import { ChairLight } from "../chairlight/passage.js";
import { RoofSeam } from "../roofseam/shift.js";
import { JettyVoices } from "../jettyvoices/office.js";
import { Gunwale } from "../gunwale/boat.js";
import { Truckle } from "../truckle/ward.js";
import { IceHands } from "../icehands/shift.js";
import { WetCostumes } from "../wet-costume/wardrobe.js";
import { LastShirt } from "../lastshirt/line.js";
import { Returns } from "../ashwood/returns.js";
import { Breakwater } from "../breakwater/bay.js";
import { Supper } from "../supper/shift.js";
import { Windwalk } from "../windwalk/crossing.js";
import { Wicket } from "../wicket/office.js";
import { Understudy } from "../understudy/row.js";
import { Woodland } from "../woodland/grove.js";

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
