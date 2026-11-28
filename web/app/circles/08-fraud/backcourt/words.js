const parts=[
  ["Ottavia's joiner's square","She taps the narrow arm against her thumb. The brass edge has been rubbed the colour of butter."],
  ["Ottavia's wrist","She leaves room for the square in her palm. There is chalk on the outside of her first finger."],
  ["Leone's thumb","He holds her wrist for a moment before he opens his own hand."],
  ["Sponge ear","Cotton has come through the skin of the sponge. It can be dipped and laid against the rag edge of the pull."],
  ["Counterproof bath","Red has settled in the bottom of the water from other attempts. The working sheet stays on the witnesses' side."],
  ["Rag edge of the pull","The short fibres curl out of the edge. Where it touches water the paper goes dark."],
  ["Carriage heel","The two old tears would meet at an angle. This brass heel can move in its slot."],
  ["Roller's draw strap","A damp pull sticks quite hard. The printer left a strip of leather underneath so he could take it up evenly."],
  ["Counterproof and its margin","The two corners on the underside face the other way. A line of tiny holes divides the margins."],
  ["Printer's open window","Ottavia has left a chair spindle under one shutter. The whole folded sheet will fit through here."],
  ["Court margin line","The little peg will catch the margin. There is a narrow passage to the window underneath it for the rest."],
  ["Waiting hand","The sheet is still easy to lift from the ledge. Someone is waiting to take its weight."],
  ["Cut edge beside the girl's own copy","The girl draws her own sheet over the proof. The little nick is in exactly the same place."],
  ["Square at the reading","The clerk gets to 'one hand twice' and stops. Someone has heard the same sentence indoors."],
];
export const courtWords=k=>parts[k-2400];
const trials=["The near edge has cleared the roller. The marks farther up the leaf are still underneath it.",
  "A little red dust, no body to the line at all. Where the paper was dry it let go without lifting any chalk.",
  "One long red abrasion. The pad slipped sideways through the nip. The two torn edges have drifted past one another.",
  "The square shows twice, facing the other way. At the second corner there is a print of the side of a thumb. Leone turns his hand over to see it better."];
function spongeReading(w) {
  if(w.court_get(2)===1)return "The sponge lets red water out in the dish. The witness sheet overhead still has both of their marks.";
  if(w.court_get(2)===2)return "The first row of rag fibres drinks. A darker edge goes up the sheet.";
  return courtWords(2403)[1];
}
// Parts whose reading follows the state of the court; the rest keep their description.
const readings=new Map([
  [2403,spongeReading],
  [2406,w=>Math.abs(w.court_get(3)-.68)<.11?"The torn edges run together through the nip. The heel rests in an old red stain.":"The carriage carries the sheet obliquely past the fixed roller. A torn fibre points across the roller's travel."],
  [2407,w=>trials[w.court_get(5)]],
  [2411,w=>w.court_get(6)===2?"The paper tears at the holes. Leone keeps the margin. The clip takes the red sheet through the pressroom.":"Ottavia takes the spindle off the sill. The little iron wheels carry the sheet away."],
  [2412,()=>"She matches the little nick and lifts her sheet again. Neri's writing is on both lines. The second corner has somebody else's thumb in it. She folds the red proof into Mara's purse."],
  [2413,squareReading],
]);
export function courtLine(w,k) {
  const reading=readings.get(k);
  return reading?reading(w):courtWords(k)?.[1]??"";
}
function squareReading(w) {
  if(w.court_get(6)===2)return "Leone puts the margin against his cuff. “I asked her. Write down that I asked her.”";
  if(w.court_clip?.(2))return "Ottavia lays the red sheet on the sill. Her joiner's square fits inside either mark. “I made them both. I hadn't expected to outlive the chairs.”";
  return "Ottavia takes the square from her apron. “The girl said she’d mind the paper. I can show you the rule in the meantime.”";
}
