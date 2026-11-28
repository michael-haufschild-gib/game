function windowGlass(w,id){
  if(id===1)return w.meter(7)>.69?"A thin shadow comes up beside the ink. A reflection leaves no such ridge.":"The box shines squarely through the sheets. The ink casts scarcely any shadow.";
  const pane=w.meter(8);
  if(pane===3)return "The sheet takes a print. The letters read from the quay, and there is ink on the paper’s edge.";
  return pane?"The proof dries blank on the line. The letters stayed in the glass.":"The little sheets fit the worn rebate of each pane.";
}
function repair(w,id){
  if(id===0)return w.meter(7)===3?"One roller pass each way. The little white seam falls on opposite edges of the ink.":"The roller has to pass both ends of the repair to leave its edge on a sheet.";
  if(id===1||id===2)return w.meter(8)===3?"Both impressions meet on the pins. There is a white slit where the metal was joined.":"A pair of pins can hold more than one sheet without moving its letters.";
  return w.prop(4,6)?"The blade has found the slit. A piece of type tilts out of the repair.":"The blade skates over the plate unless its point can pass between the impressions.";
}
function folds(w,id){
  if(id===2)return w.prop(6,6)?"Three free bobs hang through three holes. The names can slide out along the composing stick.":"The first two creases stay in place when Mara draws out the short end.";
  if(id<2)return "One crease has been rubbed on its inside, the next on its outside. The piercings move sideways as it bends.";
  return w.prop(id,4)===2?"The bob passes through its hole directly below the cut in the beam.":"A small knife cut survives above the line. The paper has a hole underneath it.";
}
function forger(w,id){
  if(id===2)return w.prop(2,4)===2?"The clean card fits the lower desk. A second edge should fall on it.":"Light from upstairs falls on the back of this card.";
  if(id===1)return Math.abs(w.meter(5)-575)<8?"The official hand appears at the upper sill. Nobody is standing there.":"A hand’s shadow travels across the high shutter.";
  return w.prop(4,6)?"A second, narrow edge meets the lower paper. The reflected hand remains upstairs.":"The wax and the old hinge both took marks. The reflected edge moves independently of the upper shutter.";
}
function debt(w,id){
  if(id===4)return w.prop(5,6)?"Both sheets take the same soft kiss of ink. Their seals are still whole.":"The trial has two edges to compare. Too deep a bite crushes the little seal.";
  if(id===0)return "The iron is thicker than the paper seal. There is a drawer for spare packing below the bed.";
  if(id===1)return "The strip will touch one edge first if the beds stand at different heights.";
  return "The stop limits both beds with one screw. Its high marks are dark with overprinted trials.";
}
function ownHand(w,id){
  if(id<3)return ["The loose scrap slides beside a torn original that remains tied to its twin.","Mara’s name reads the right way only through glass. The tear does not fit.","The mark of the office lies on top of the dry ink. It came later.","The fibres join across a fold that has never been cut. There is writing on the back."][w.meter(7)];
  if(id===3)return w.meter(5)>.72?"The board that looked bare holds the dents of a pen.":"Across the paper, shallow light separates a pencil line from a pressure mark.";
  if(id===4||id===5)return w.meter(0)===1?"There is an impression from each side, with the original still on the cord.":"One face can be rubbed twice without giving the words on its reverse.";
  return w.prop(8,6)?"Both boards take up the sentence. A correction survives in the margin.":"The torn end fits one board. The other can still catch sideways light.";
}

const observations=[windowGlass,repair,null,folds,forger,debt,ownHand];
export function fraudObservation(scene,wasm,id,aim){
  if(scene===51)return inkPlacement(scene,wasm,id,aim);
  return observations[scene-49]?.(wasm,id)??"";
}
import { inkPlacement } from "../../forged-ink/words.js";
