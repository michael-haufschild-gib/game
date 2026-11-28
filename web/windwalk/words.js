const WORDS=[
  ["Storm reef","A red rag is whipped round the shutter rope. It runs from the brown sail through both balconies. Four close coils on the post make a shelf for the knot."],
  ["Bice’s single purchase","Bice holds out the one rope. “Pull. That’s one pot of blue. I bring up six before curtain.”"],
  ["Two-hand stirrup","Toma puts his stiff middle fingers into the old return stirrup. There is room for a rope through its iron thimble."],
  ["Running splice","Bice has unlaid the end herself. It fits through either the twin stirrup or the block above her pail."],
  ["Empty cheek of Bice’s block","One groove still has its original red paint. A second fall would share the weight."],
  ["Returning haul","A short wooden grip rides the endless rope. Its two stops are worn smooth."],
];
export const windWords=k=>WORDS[k-1600];
function reefLine(reef){
  return reef>.82?"The canvas gathers on its reef. The shutter closes across the wind. The slats settle between the balconies.":"Air fills the remaining canvas. The working end of the boards follows it up.";
}

export function windLine(w,k,placed=false){
  const at=w.windwalk_get;
  if(k===1600)return reefLine(at(6));
  if(k===1601 && placed)return at(1)&1?"Mara gets the pot two fingers off the floor. When it comes down Bice takes her shin away. The old dent fits it.":"The tail has more travel in it. Bice waits beside the full pot.";
  if(k===1602)return "“I sang into his blue cup once,” Rosina says. “Now the stalls hear me every night.” Toma’s bad fingers won’t close round the stirrup. “Two boiled eggs,” he says. “One in each pocket.”";
  if(k===1603)return spliceReading(at,placed);
  if(k===1605 && placed)return lastHaul(at(2),at(3),at(14),at(15));
  return windWords(k)?.[1]??"";
}
function spliceReading(at,placed){
  if(placed)return spliceLine(at(2),at(12));
  if(!(at(1)&1))return "Bice puts a foot on the loose line. “Feel what I’ve got first.” She offers Mara the single purchase.";
  if(!(at(1)&2))return "“And his hand?” Bice looks over toward the double stirrup.";
  return windWords(1603)[1];
}
function spliceLine(branch,tension){
  if(branch===1)return "Bice serves the splice into the twin stirrup. Rosina puts a hand on each strand. “You can bring your eggs over yourself now.”";
  if(branch===2)return "Bice reeves her second fall. Both cheeks of the block take the pail. She lifts it with one hand, then picks up her brush with the other.";
  return tension>.065?"The splice kicks back. Bice catches the red rag. “Feel the strain? Follow that red end back past the handrail. The slatted shutter is pulling on us.”":"The splice drops clear. Both eyes still hang open.";
}
function lastHaul(branch,stroke,served,aboard){
  if(served&&stroke<.95)return branch===1?"The seat comes back on its own. Toma and Rosina have salt on their fingers.":"Bice sends the empty cradle back for another load. Rosina has kept the warm egg.";
  if(stroke<.95)return "The wheel stops under Mara’s hand. The load stays where the return rope holds it.";
  if(!served && !aboard)return "The stage runs out empty. A chalk sole on the near boards marks where someone has to step aboard. The hauling rope will bring the stage back.";
  if(!served)return "The stage noses against the landing. The other egg is on its way. Rosina is still coming along the boards.";
  return branch===1?"Toma sits down beside Rosina and knocks the two eggs together. One breaks. They peel that one first.":"Bice brings the full blue pot alongside without a bruise. Rosina finds the egg Toma sent over in the empty pot. It is still warm.";
}
