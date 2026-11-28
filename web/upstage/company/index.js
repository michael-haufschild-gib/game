import { rawToWorldY } from "../../stage/registration.js";
import { settledCue } from "./cues.js";
import { lowerRow } from "./row.js";
import { payingPassage } from "./passengers.js";
import { riverSong } from "./banks.js";
import { dryStocking } from "./stocking.js";
import { commonHand } from "./neighbors.js";
import { publicPages } from "./square.js";
export { createDistantCues } from "./cues.js";

// Locations are plotted on the original plates. X stays fixed, and the
// hanging galleries, stone shelf and paving follow their registered Y.
const score=new Map([
  [6,[633,307,.91,lowerRow]], [27,[537,344,.91,payingPassage]],
  [34,[428,381,.84,riverSong]], [42,[673,389,.83,dryStocking]],
  [52,[691,349,.95,commonHand]], [63,[540,384,.86,publicPages]],
]);

export function drawDistantCompany(ctx,room) {
  const site=score.get(room.scene);
  if(!site)return;
  const [x,y,scale,paint]=site;
  ctx.save();
  ctx.translate(x,rawToWorldY(room.scene,x,y));
  ctx.scale(scale,scale);
  paint(ctx,room.distantCue ?? settledCue(room),room);
  ctx.restore();
}
