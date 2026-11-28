const catalogue=[
  ["Street step","Salt has dried on the wicker handle. The little heel marks end beneath the worn patch on the sill."],
  ["Girl’s strip of blotter","The torn strip comes from a pay envelope. Lucia’s folded copy is still under the girl’s coat."],
  ["Intake tray","A swinging tongue connects the front of the tray to a green board above the high glass."],
  ["Loading lip","The front edge of the hinge is worn to the width of a folded bill."],
  ["Split brass tally","The punch has bitten through one corner. A shelf number is scratched on the other."],
  ["Green receipt board","A little crank under the board follows the front tray. No string goes on towards the reading shutter."],
  ["Drying drawer","There is a brass dog in the runner. Turned-down paper catches against the lip at the back."],
  ["Receipt shoe","A V has been filed into the end. Its second half is missing."],
  ["Reading latch","The window catch has a square end. Dry flour runs across both pieces of timber."],
  ["Flour in the rebate","A finger has marked the wood with flour. From the back one can feel where the grain changes."],
  ["Wicket counterweight","Two eyes will take its pin. One line goes out to the cloth; the other passes under the desk."],
  ["Awning tackle","The outer sheave pulls the projecting cloth over the street stool."],
  ["Sill foot","The inner eye catches the hinge below the public writing shelf."],
  ["Wicket purchase","The running end hangs between two spindles. Only the eye bearing the iron takes the pull."],
  ["Clerk’s rolling stool","There is a patch of dry cobble outside. Inside there is a shoe-shaped hollow under the end of the desk."],
  ["Clerk’s open hand","He can take the supported end once the stool stands under the cloth or the desk."],
  ["Caller’s scrap","The girl keeps her folded roll inside her coat. She will try a scrap where she can see somebody’s eyes."],
  ["The unmatched shoes","There is chalk inside the toes. The clerk has brought them down to the square."],
];
export const wicketKind=k=>k>=1400&&k<1400+catalogue.length;
export const wicketWords=k=>catalogue[k-1400];
export const wornTally=(w,p)=>p.kind===1404 && w.wicket_get?.(5)===2;
function paper(f){
  if(f(2)===2)return "The little strip went over nose first. Its unwritten side was uppermost when it reached the drawer.";
  if(f(2)===1)return f(1)<.53?"The strip sits on the pin. The heavy end of the tray is still on the street side.":"The strip is moving. A bright corner goes up as the other slips across the inner lip.";
  return f(0)>=137&&f(0)<=153?"She will lend Mara the scrap from her pay envelope. “The other one stays with me.” The loading lip is level with her cuff.":"The girl's cuff strikes the wood below the mouth. Her shoes cannot find the worn patch from here.";
}
function rear(k,f){
  if(k===1407)return f(5)===3?"The missing corner fills the V. Two halves of the same tally lift the drawer dog.":"The wheel has a V at the end. The split tally that came out in the street has its other half.";
  if(k===1408)return "Square iron. The tally has a V. The clerk puts the green board up with the reading latch still fast.";
  if(k===1406)return f(6)<.14?"The drawer comes a thumb’s width and stops against the receipt shoe.":"The folded strip lies face down behind the lip. The flour stripe on the rebate goes on under the wood.";
  if(!f(7))return "The drawer masks the back of the rebate. A little more of the white edge would come into view farther out.";
  return "Mara follows the white ridge with her finger. It runs unbroken from jamb to shutter. The clerk did take the sheet. The girl never saw him look at it. He sets two mismatched shoes on the floor.";
}
function refusal(scene,journey){
  if(scene===55)journey?.wicket?.pointToDrawer?.();
  return "The clerk leaves the counter set as it was that morning. “Come round the back of the office first. The drawer sticks.”";
}
function shift(k,f,scene,journey){
  if(!f(7))return refusal(scene,journey);
  if(f(14))return f(14)===1?"The clerk has the awning and the shoes out on the street. The girl can see him. She folds her scrap away.":"The shelf stays down at the girl's height. The clerk has brought his chair round. She takes her scrap back.";
  if(k===1410)return ["The iron can go to either end. One rope leads to the cloth. The other disappears under the shelf.","The street tackle takes the iron. Hauling down the free end will run the cloth out.","The weight is under the sill. Paying the free end back will bring the writing desk down."][f(8)];
  if(k===1415 || k===1416)return trial(f);
  if(k===1414)return f(10)<119?"The stool has come out among the wet footprints. Only the extended awning can keep it dry.":"The seat runs under the writing shelf. Look where the broad end of the prop meets the wood.";
  return catalogue[k-1400][1];
}
function trial(f){
  if(f(13))return "The clerk has hold. “Come up, then.” The girl tears the corner off a piece of waste. Her other hand stays over the original.";
  if(f(8)===1&&f(11)<-.72)return "The cloth covers the dry patch. The stool must come out where the next caller will be standing.";
  if(f(8)===2&&f(11)>.72)return "The clerk bears down. The shelf kicks his hand back. A stool once stood in the worn hollow under its end.";
  return "The clerk puts out his hand. The girl waits for him to take some weight. The two ends of the purchase lead to different places.";
}
export function wicketLine(w,k,scene,journey){
  const f=w.wicket_get;
  if(k===1400||k===1401||k===1402||k===1403)return paper(f);
  if(k===1404)return ["","The brass has fallen into the cup.","One half is tucked into Mara’s sash. It will meet a V, but cannot fit a square latch.","The two broken corners make one rim. The filed tally holds the drawer dog up."][f(5)];
  if(k===1405)return "The green board says RECEIVED. It can turn before anything has passed the lip. The reading shutter below it has stayed quite still.";
  if(k<1410)return rear(k,f);
  if(k===1417)return f(14)===1?"A woman holds one of the shoes under the street awning. The clerk kneels to see whether her heel reaches the seam.":"A small man sets his ankle on the lowered shelf. The clerk tries the wider shoe. The next caller can see both of their faces.";
  return shift(k,f,scene,journey);
}
