const words=[
 ["Boom snare","The red bight will take either bank pin. Its two sides are worn where the lowest fork runs through."],
 ["West bank pin","The pin bends away from the water. Above it a stripped willow leans to the sound of a wet foot."],
 ["East bank pin","Two loose turns go round this pin. The splash must come from the same bank to bring the fork into the loop."],
 ["Linen cord","This cord draws the torn piece sideways. The lamp from the plaster hands throws another image over it."],
 ["The empty hands","Three white stitches cross the soldier’s split cuff. Behind it, in the old woman’s open palm, the green foot has two toes facing each way."],
 ["Rolling bearing","A little iron wheel works under both ends of the timber. The low end is taking more weight. Bring the wheel under it."],
 ["The woman’s wrist","The empty sleeve cups the bird’s weight once the old carrying stick is level."],
];
export const woodlandKind=k=>k>=1500&&k<1500+words.length;
export const woodlandWords=k=>words[k-1500];
function arrival(f){
  if(f(5))return f(5)===1?"The old woman takes the warm fold against her ribs. The soldier's three rows of mending rub against her thumb.":"The old woman has the branch. One claw tightens under the leaf. The soldier folds his strip back into his coat.";
  if(!f(3))return "Her two hands hold different parts of the dark. The torn sleeve can still be seen on linen back in the Plaster Hands.";
  if(f(12)!==3)return "The old carrying stick hangs on two lines. One goes back to each of the copyists’ board rests.";
  if(!f(13))return "The little coat is empty. In the brake room the carter still has the soldier's parcel.";
  return "One arm comes up empty. The girl puts two fingers under the low end. The rolling iron has to take its weight.";
}
export function woodlandLine(w,k){
  const f=w.woodland_read;
  if(k===1500){
    if(f(1))return "The fork has gone through. The willow lets the water go. Its red line runs through a ring into the next flat.";
    return f(0)?"The snare is open at the bank pin. A splash on the other side bends the willow away from it.":"The boom rope has been left open. There is a river pin on either bank.";
  }
  if(k===1503)return !f(1)?"An empty patch of linen. A red cord comes down from the fork and goes back towards the ochre creek.": "The two halves of the old woman's sleeve move past each other. The pale cuff belongs at the end of the open hand.";
  if(k===1504&&!f(3))return "The cuff is drawn half on the fork and half on linen. Both halves have a white buttonhole.";
  if(k===1506)return arrival(f);
  return words[k-1500][1];
}
