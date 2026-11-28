const words=[
  ["Swallow bowl","A blue feather runs along the rim. Underneath, a thumb-sized chip breaks its broad white foot."],
  ["Shoe of nested bowls","Four washed bowls ride the same sliding oak foot. The opposite lip can rise, meet the trough, or dip below it."],
  ["Public return","The free chute shines all the way to the top. There is no place on this side for a ladle."],
  ["Lower serving hatch","Ada keeps the ladle over the pot. Neri waits beside the opening with an ordinary supper spoon."],
  ["Basket of fever cups","Three little brown-stained cups in one carrier. Each has a narrow, unbroken foot. Livia keeps the three together."],
  ["Return berth","The rod here is scarred where a bowl meets the bottom of the wicker."],
  ["Separate draining rail","Three round brown stains have dried on this shelf. The soup trough passes clear of it."],
  ["Delivered swallow bowl","A broken white foot under the blue swallow. Marks inside and below a dish can tell two quite different things."],
  ["Small mark in the cloth","A close unbroken ring with a brown centre, the width of a fever cup."],
  ["Broad mark in the cloth","An open crescent in the damp linen. Look where its two loose ends turn under."],
  ["Lining roller","The sewn hem runs round a broad circular cradle. Moving the knob turns the old mark under the new heel."],
  ["Corner of the lining","Livia holds her hand over the dish. The corner can be raised to show where the two feet meet."],
  ["Stay under the drying rack","A notched stay takes the weight of the loaded frame when it rises against the public window."],
  ["Empty drying screen","The linen slides into a recess. The fever basket hangs between the runner and the far wall."],
  ["Returning dish cradle","Two strings lead uphill to the stocking place. An iron counterweight hangs behind this empty cradle."],
  ["Next helping","A second dish of warm broth. A man folds his crust about a split to keep the crumbs inside."],
  ["Diner’s open hand","He has his bread ready. His other hand is free for the bowl."],
  ["Cradle pin","The pin holds the little lift until someone takes out the slack."],
];
export const isScullery=k=>k>=1800 && k<1800+words.length;
export function sculleryWords(k){return words[k-1800];}
function arrival(f){
  if(f(3)===6)return "The loaded rack tipped below the oak lip. The dish went into the rinse. Its inside is clean again.";
  if(f(3)===2 && f(6)>.588 && !f(5))return "The blue rim has met wicker. Livia counts the three little brown cups with one wet finger. “They go on their own shelf.”";
  if(f(3)===1 && !f(17))return "The dish rests against the uphill lip. The hand beneath the other arm can still move all four clean bowls together.";
  if(f(4))return "Ada ladles from the pot. Neri catches the child's face in the glaze. “Hold still. You've two noses.”";
  return "The bowl went through the public side. Livia tips it and the clean glaze takes the light.";
}
function cloth(f){
  if(f(9))return "Livia lifts the cloth. The two broken ends touch the chip. Inside the bowl a dark ring of supper still clings. The inspector rubs at her chalk.";
  if(f(3)===4)return "The fever cup's little print sits entirely inside the broad heel. The two circles never touch.";
  if(f(3)===5 && !f(16))return "The heel rocks. A crescent of the old mark shows on either side of the broken foot.";
  if(f(16))return "The broken ends meet. Nothing clings inside the dish. Livia runs a finger round the clean glaze. “I can give you a dozen like that.”";
  return "The return cradle hangs on a weighted line to the stocking shelf. The two hollows in the cloth are still bare.";
}
function view(f){
  if(f(12)===1)return "The man dips his crust. Through the propped rack the inspector sees the used bowl go into Livia's hands. She strikes through the empty space.";
  if(f(12)===2)return "The inspector kneels beside the open screen and sees the man's crust darken. Livia gives the next clean bowl to Ada. The chalk changes hands.";
  if(!f(5))return "The wicker catches the runner. Livia keeps one hand on the three brown cups.";
  if(f(15)===1)return "The rack rests against its stay. Livia puts out a hand for the next used dish, in full sight of the desk.";
  if(f(15)===2)return "Daylight crosses the old drain. The inspector kneels to see below. The rack has room to keep working.";
  return "The public hatch sees the backs of clean bowls. Two paths to the inspector are blocked by different things.";
}
export function sculleryLine(w,k){
  if(!isScullery(k))return "";
  if([1800,1801,1802,1803].includes(k))return arrival(w.scullery_get);
  if([1807,1808,1809,1810,1811].includes(k))return cloth(w.scullery_get);
  if([1812,1813,1815,1816].includes(k))return view(w.scullery_get);
  return words[k-1800][1];
}
