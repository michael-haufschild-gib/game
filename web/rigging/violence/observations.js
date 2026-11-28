function river(w,id) {
  if(id===1)return w.prop(1,4)===2?"The line pulls from upriver. Red water combs past the free end.":"The guy hangs back with the current. A worn ring stands on the far side.";
  if(id===0)return Math.abs(w.meter(8)-w.meter(5))<.075?"The black wet end and the dry end hang the same distance above the stain.":"The wet end hangs lower. The sling can slide along the whole plank.";
  return w.meter(7)>.6?"The tackle takes the weight. Mara watches which end tries to fall.":"The timber rests on the trestle. Water still runs out of its dark end.";
}
function branches(w,id){
  if(id===0)return w.prop(0,4)===2?"The tree’s heel settles in the old worn socket. A branch scratches its former streak on the wall.":"The cast swings past a square hollow in the deck.";
  if(id===1)return Math.abs(w.meter(8))<.08?"The string below the last wrist stops swinging.":"The pig pulls at one side of the branch. Its distance from the trunk changes the pull.";
  return w.prop(3,6)?"The cast points just past the brake, where a little door shows through.":"The crooked cast and the brake have cast two separate edges on the cloth.";
}
function rain(w,id){
  if(id===2)return w.meter(7)>.62?"The slurry drops into the pit. A pale shelf starts to form along its wall.":"Grey water is getting into the bearing. The pit stays dark.";
  if(id===0)return "One side of the roof takes the fall. Follow the crease down to the iron wheel.";
  return w.meter(6)>.35?"Water carries the falling ash along the low panel.":"A dry ridge of ash settles into the canopy seam.";
}
function witness(w,id){
  if(id===0)return w.prop(0,4)===2?"Three cuts on the pig face the upper rail. The little stage comes into its proper angle.":"The view through the slats misses the lower door.";
  if(id===1)return Math.abs(w.meter(4)-620)<8?"The waiting boat and the wrist can occupy the same smoked plate.":"The lamp casts the boat beside the frame. A hand comes up a moment later.";
  return w.prop(3,6)?"Boat and hand are on the plate together. The old woman at the brake is Mara.":"The cord turns only the little model. The memory has already happened.";
}
function sill(w,id){
  if(id<2)return w.prop(id,4)===2?"The shoe fits the guide. Its iron lip can rise with the pocket.":"The lip lies on the stone beside two guides.";
  if(id===3)return Math.abs(w.meter(4)-w.meter(5))<.1?"The two water stains stand at the same height.":"A stream passes through the link. The narrower pocket loses height faster.";
  return w.meter(8)>.7?"Light comes through under the square bottom bar.":"The lower bar hangs on its high corner. Hauling harder would bind it.";
}
function traverse(w,id){
  if(id===0)return w.prop(5,6)?"The far shoe takes the brace. Mara can let go.":"Its iron shoe fits a rest at each end and a cradle under the travelling wheel.";
  if(id===1)return w.prop(1,4)===2?"The carriage still carries the weight meant to hold the door.":"An empty carriage rolls a little at the touch of a thumb.";
  if(id===2)return w.meter(8)?"The far sheave takes the rope. The short guide is the only loose part.":"The loop lies beside the near prop.";
  return w.meter(4)>=615?"The suspended post is in reach of the empty far shoe.":"The trolley runs up against its guide. The old scratches carry on beyond the stop.";
}
function door(w,id){
  if(id===0)return "Red water finds the empty scenery tank. Its rope draws on the upper walk.";
  if(id===1)return w.meter(4)<-.12?"The upper walk has settled on its stone braces. Another line leads from it to the tank.":"The upper walk stays level as the other line takes the weight.";
  if(id===2||id===3)return w.meter(8)?"The far brace holds. Both of Mara’s hands are free to carry the boards.":"The curtain clears the lip only while its own line bears the weight.";
  return w.meter(0)===1?"Both boards lie level on the far sill. There is room to sit.":"There is a second rest on the far stone, cut to the same depth.";
}

const observations=[river,branches,rain,witness,sill,traverse,door];
export function violenceObservation(scene,wasm,id){
  return observations[scene-42]?.(wasm,id)??"";
}
