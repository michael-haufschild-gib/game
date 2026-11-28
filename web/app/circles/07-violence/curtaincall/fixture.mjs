import { enter,freshJourney } from "../../../game/testing/gestures-fixture.mjs";
// The v1 room fixture already owned passage at its own mark. A fresh local
// dossier exercises the new gate while keeping that real room and its actor.
export async function openCurrent(){
  const old=(await enter(47)).play,save=old.save();
  save.curtaincall={...save.curtaincall,prior:false};
  return freshJourney(save);
}
