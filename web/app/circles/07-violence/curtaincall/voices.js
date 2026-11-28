const entries=[
  ["Brake-picture handline","Three grooves cross the drum. The deepest one stops where the painted iron meets a wooden handle."],
  ["Near scupper brass","An oval cutting in the near gunwale. The copper around it has turned green in a long foot-shaped stain."],
  ["Far skeg glass","Across the low opening, a clear drain hole and a bright wear mark share one thin strip of light."],
  ["Curtain stirrup","The leather runs over a purchase into the foot of the iron. Its toe fits the floor staple."],
  ["Stirrup’s floor staple","A half-moon of leather has polished the underside of the iron loop."],
  ["Chest’s shipping handle","The long handle passes through an oak socket. A pale scrape runs inboard as far as a thumb mark."],
  ["Chest’s turning purchase","The flat turns about the pin at its centre. Its outer corner has a bruise the shape of the cheek."],
  ["Loose hinge pin","The hinge pin comes into the rope dresser's palm. She has an empty brass eye on her belt."],
  ["Rope dresser’s belt eye","The eye takes a long brass pin. The rope dresser puts her other hand under the edge of the lid."],
  ["Long lath lid","Two cleats bind three long laths together. Their bruised ends are wide enough to bear on a pair of low cheeks."],
  ["Carpenter’s test board","A short bare board bears the wing carpenter's old plane marks. He wants to take it through with his mate's hand at the other end."],
  ["Carpenter’s receiving hand","The carpenter's hand is quite still. He leaves the other one free in case the lid tips."],
  ["Near lid bearing","One edge of this cheek shines where a lath has rocked against it."],
  ["Far lid bearing","The other cheek has a broad dry top. There is a hatch between the two."],
  ["Rest beneath the copyists’ boards","There is a shallow working impression under the end. The clean face above it is still bare."],
];
export const curtainWords=k=>entries[k-2300];
function report(w,k){
  const seen=w.curtain_get(1);
  if(seen===3)return "“I taught them to ship the handles,” Mara says. The far side of the boat had room. The hand she left out of her drawing had begun the turn.";
  if(k===2301 && (seen&1))return "The near scupper swallowed water at the brake mark. The soldier's blanket has a stripe the colour of the river.";
  if(k===2302 && (seen&2))return "The far scupper stayed dry. Behind it a wrist had already sent the handle inward when the iron took it.";
  return "A hand runs over the wooden handle. The deepest scratch in the drum has not yet come under the pawl, or the light has not reached this side.";
}
function restingLid(bearings){
  if(bearings===3)return "Both cross-cleats sit flat on the cheeks. The rope dresser lets go of the lid with one hand.";
  if(bearings>0)return "One cheek has taken the lid. There is daylight under its other end. The carpenter keeps a hand below the gap.";
  return curtainWords(2309)[1];
}
export function curtainLine(w,k){
  if(k===2301 || k===2302)return report(w,k);
  if(k===2306 && w.curtain_get(10) && w.curtain_get(6)<.93)return "The outer end struck the cheek. Pale wood shows where it met the bruise. The body of the chest still had room to turn.";
  if(k===2309)return restingLid(w.curtain_get(22));
  if(k===2314)return w.curtain_get(14)===1?"The rope dresser’s dry coil left two turns under the copyists’ boards. In her drawing Mara can put a hand at the turn.":"Both rests have the lid’s three grooves in them. They held the copyists’ boards clear of the wet. Mara can put the working hand back into her drawing.";
  return curtainWords(k)?.[1]??"";
}
