import { by as beside } from "../../../game/testing/gestures-fixture.mjs";
import { seatBoth } from "../boardends/rehearsal.mjs";
import { passCurtainCall } from "../curtaincall/rehearsal.mjs";

export function walkToPrinter(play) {
  passCurtainCall(play);
  const trolley=beside(play,47,310);
  trolley.dock(0,6);
  trolley.move(1,367,405);
  trolley.dock(2,8);
  trolley.dock(0,7);
  trolley.move(4,674,377);
  trolley.move(3,635,373);
  trolley.dock(0,9);
  trolley.proof(5);
  const boards=beside(play,48,330);
  boards.dock(1,8);
  boards.move(2,518,405);
  boards.wait(3);
  boards.move(0,398,377);
  boards.wait(5);
  boards.dock(3,9);
  boards.move(2,518,343);
  boards.wait(2);
  boards.dock(5,10);
  boards.dock(4,11);
  boards.proof(6);
  seatBoth(play);
  return beside(play,49,200);
}
