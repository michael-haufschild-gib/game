import { afterWedding } from "./wedding-lines.js";
import { afterDrum } from "./drum-words.js";

function flags(w){
  const diff=w.meter(4)-w.meter(5);
  if(w.meter(8)===2&&w.prop(1,1)<w.prop(0,1)-25){
    return w.prop(1,3)<-.15?"The loose corner is trailing up. The cloth keeps sinking on its way to the hand.":
      "The loose corner streams straight back. It has already passed the tilted cloth.";
  }
  if(Math.abs(diff)<14)return "The upper pennant dips towards the lower hand on its way back. The scarf is still caught where it last landed.";
  return diff<0?"The flags point past each other. The returning air passes well over the palm.":"The return stream bends so low it runs under the waiting hand.";
}
function cart(w,id){
  if(id===0)return w.meter(7)<.68?"The lower seam takes the wind. The windward runner still needs weight.":"A broad sail tugs at the high side until a runner lifts.";
  return w.prop(1,4)===2?"The copper sits over the windward runner. The widow takes her hand off the cart.":"The copper and the wind are loading the same runner.";
}
function whisper(w,id){
  if(id===0)return w.meter(8)<.12?"The whisper at the broken elbow falls away. There is still a breath in the long tube.":"A draft comes past the felt. The listener has stopped hearing the other end.";
  if(id===1)return Math.abs(w.meter(4)-w.meter(5))<12?"The mouth points towards the listener’s ear. Even a weak breath should stir silk there.":"The sound strikes the cloth beside the listener’s head.";
  return w.prop(2,4)===2?"The listener wears the ribbon. Watch which breath reaches her.":"The ribbon shows a breath only where somebody is waiting to hear.";
}
export function gauzeWeights(w){
  const ends=[w.meter(9),w.meter(10)];
  const left=ends.includes(1),right=ends.includes(2);
  if(ends[0] && ends[0]===ends[1]){
    if(ends[0]===3)return "Both leads hang side by side from the high batten. Below them the two hems still swing.";
    return ends[0]===1?"Both leads pull on the near hem. The far skirt keeps lifting away.":
      "Both leads are on the far skirt. The near hem flutters clear of the boards.";
  }
  if(left && right)return w.meter(7)>65?"Each hem carries a weight. There is room between the skirts to see the writing hand.":
    "A lead hangs from each lower hem. The swing is dying, but the two painted skirts still overlap.";
  if(left)return "The near hem hangs heavy. Wind lifts the free edge of the farther skirt.";
  if(right)return "The far skirt hangs on the lead. The loose near hem keeps slapping the boards.";
  return ends.includes(3)?"The batten takes the weight high above the dancers. Both lower corners still move in the wind.":
    "Both lower hems are loose. Two creased pockets open as the cloth swings out.";
}
function gauze(w,id){
  if(id<2)return gauzeWeights(w);
  if(id===2)return "The two painted faces part. The writing hand underneath falls on a different piece of cloth.";
  return Math.abs(w.meter(4)-w.meter(5))<8?"The desk shadow meets its old mark. The hanging sheets must stay apart long enough to hold it.":"The stationary desk and the inked outline have two edges.";
}
function bellows(w,id){
  if(id===0)return Math.abs(w.prop(0,1)-w.prop(5,1))<2?"Both cloth tongues lift at once. The exhaust cannot let go of the last breath.":"The patch closes around the leather. The exhaust tongue can fall again.";
  if(id===1)return "The copper draws the empty bellows open. The stroke changes as the weight moves away from the hinge.";
  return w.meter(8)>.7?"The flap falls shut after the first breath. The farther tongue can answer on the return.":"The flap moves only a finger’s breadth. Air leaks past on the return stroke.";
}
const observations=[flags,cart,whisper,gauze,afterWedding,bellows,afterDrum];
export function lustObservation(scene,wasm,id){return observations[scene-7]?.(wasm,id)??"";}
