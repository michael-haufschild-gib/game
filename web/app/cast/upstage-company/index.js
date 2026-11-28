import { rawToWorldY } from "../../scenery/plates/registration.js";
import { createDistantCues as cuesFor,settledCue } from "./cues.js";
import { lowerRow } from "./row.js";
import { payingPassage } from "./passengers.js";
import { riverSong } from "./banks.js";
import { boyAtTrestle,dryStocking } from "./stocking.js";
import { commonHand } from "./neighbors.js";
import { publicPages } from "./square.js";

// Locations are plotted on the original plates. X stays fixed, and the
// hanging galleries, stone shelf and paving follow their registered Y.
// A fifth entry tells when a workshop stages the same people in front.
const score=new Map([
  [6,[633,307,.91,lowerRow]], [27,[537,344,.91,payingPassage]],
  [34,[428,381,.84,riverSong]], [42,[673,389,.83,dryStocking,boyAtTrestle]],
  [52,[691,349,.95,commonHand]], [63,[540,384,.86,publicPages]],
]);

// The scenes whose companies the score places; only these answer cues.
export const scoredScenes=new Set(score.keys());
export const createDistantCues=()=>cuesFor(scoredScenes);

// Where a scored company stands in a room, in stage pixels, and whether its
// people perform behind the stage or a workshop has them in front.
export function scoredCompany(room) {
  const site=score.get(room.scene);
  if(!site)return null;
  const [x,y,,,inFront]=site;
  return {x,y:rawToWorldY(room.scene,x,y),behind:!inFront?.(room)};
}

export function drawDistantCompany(ctx,room) {
  const site=score.get(room.scene);
  if(!site)return;
  const [,,scale,paint]=site,{x,y}=scoredCompany(room);
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(scale,scale);
  paint(ctx,room.distantCue ?? settledCue(room),room);
  ctx.restore();
}
