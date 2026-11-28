import { physicalWalk } from "../../../game/testing/gestures-fixture.mjs";
import { workWicket } from "../wicket/rehearsal.mjs";
import { exposeBothBoards } from "./boards-rehearsal.mjs";

export function readyRack(g) {
  const j=g.play;
  for(const [scene,x] of [[50,95],[53,747],[55,149]]){
    physicalWalk(j,scene*960+x);workWicket(j,scene);
  }
  exposeBothBoards(g);
}
