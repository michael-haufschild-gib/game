import { witnessPlacement } from "../../witness-lantern/reading.js";

function ferry(w,id){
  if(id===0)return Math.abs(w.prop(0,1)-w.prop(5,1))<2?"The line slants across the current. Water now has something to pull against.":"The painter draws back towards the same bank. Watch the cork beside the next piling.";
  return w.meter(4)>.34?"The blade feels the current on one face. The near mooring is the last line to cast off.":"The rudder is letting the current pass down both faces.";
}
function mills(w,id){
  if(id===1)return w.prop(1,4)===2?"The paddle is dividing the wash at the crossing. Each wheel has a clear intake.":"The wash from the near wheel turns across the mouth of the far race.";
  return Math.abs(w.meter(7)-.5)<.08?"The headstream divides evenly here. Below the surface the two ropes are still taking different strains.":"The rope on the slower wheel pays the ladder back out.";
}
function masks(w,id){
  if(id===0)return w.meter(8)>.33&&w.meter(8)<.67?"The bead follows the middle mouth down to the line crossing the ferry.":"The bead stays on a single rope even where two lines pass.";
  if(id===1)return w.prop(1,4)===2?"The middle mask lifts in the current. Its neighbours still have moorings of their own.":"The middle rope lies across the bow.";
  return w.prop(9,6)?"There is room on both sides of the hull. The two faces look at the same clerk.":"A tight outer line puts its mask across the width of the boat.";
}
function jetty(w,id){
  if(id===0)return w.meter(7)<.36?"The tray floats in quiet water. Ripples under a piling can reach its lip.":"The whole tray shakes with the wake. A smaller tremor is hard to see.";
  if(id===1)return w.prop(3,6)?"This post moves the water and the plank together. Something hollow strikes beneath it.":"The loudest board can pass on a knock from another pile. The tray shows where the water moved.";
  return w.prop(2,4)===2?"The prop bears against stone under the boards. The wrapped box cannot get away.":"The water can carry a loose box as far as the catch at the end of the pier.";
}
function gate(w,id){
  if(id===7){
    const tide=w.deposition_value(1);
    if(tide<0)return "An iron lip on each cork can press the paper against the wet float.";
    return Math.abs(tide-368.7)<7?"One wet crease lines up across both floats. Mara folds the oilskin around the mark.":"The fold has taken this float’s height. Across the gate the other cork stands at a different line.";
  }
  const head=Math.abs(w.meter(4)-w.meter(5));
  if(id===2)return head<3?"Both floats stand level. The wood swings in its hinges at the touch of a hand.":"The floats disagree. Water on the high side presses the whole face of the door.";
  if(id===1)return w.meter(8)>.35?"The two chambers speak through the low pipe. The higher float starts down.":"The low pipe keeps its two sides separate.";
  return w.meter(7)>.8?"The admitted stream pushes towards the far sill. The ferry moves only if the leaf can swing clear.":"The feeder runs away from the upstream chamber. The low pipe can settle its head.";
}
function cord(w,id){
  if(id===8){
    const mark=w.deposition_value(2);
    if(mark<0)return "Dry paper slips over the mud. Ada’s rubbing needs the line from the water and the ninth knot clear of the sheave.";
    return Math.abs(mark-368.7)<3.21?"Eight short impressions. The ninth falls across the stitched turn.":"The ninth knot prints beside the stitched turn. The old water line came from one side of the gate.";
  }
  if(id===0)return w.prop(0,4)===2?"The work float has begun to turn broadside to the pull.":"The box turns end-on and leaves the axle in the clay.";
  if(id===1)return w.prop(1,4)===2?"The strop is under the sheave. The broad side of the float can bear its weight.":"The short strop lies slack of the buried axle.";
  if(w.meter(5)<.72)return "The cord cuts deeper into the mud while the axle is resting on its bed.";
  return w.meter(4)>.25?"The ninth knot comes up through the open side. Its silt band stays on the cord.":"The bearing is up, but an upward pull wedges the cord in the throat of the block.";
}
const observations=[ferry,mills,masks,jetty,gate,cord,witnessPlacement];
export function wrathObservation(scene,wasm,id){return observations[scene-28]?.(wasm,id)??"";}
