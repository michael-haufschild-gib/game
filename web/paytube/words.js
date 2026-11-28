const fittings=[
 ["Leda’s star-cut copper","A single nick crosses the face and the rim. Leda has taken this penny from the little purse nearest her own skin."],
 ["Tin practice round","The apprentice had to learn the sound of the call. The tin disc has the same diameter as a penny. Its clipped edge is almost white."],
 ["Service mouth below the private rail","Leda holds the cover above an oak race. The marked edge of a coin can be followed through the small windows."],
 ["Sera’s felt thumb","She uses this thick sleeve to turn hot wick screws. Both the oak striker and the bottom of the private cup have a place worn to that shape."],
 ["Return pocket on the cord","A plain leather pocket travels along the return line. Leda holds its other end above the working mouth."],
 ["Oak call knuckle","The tongue in the race works this long rod. Its nib writes a broad mark on the left side of the strip."],
 ["Drawer’s felt socket","The brass collector rests on this heel. Its fine nib writes on the other side. The dark socket lines its bottom."],
 ["Narrow pipe throat","The two races run one above the other through this little keeper. The deep felt sleeve fits across both mouths."],
 ["Sera’s public saucer","Sera has scoured the brass inside until she can see things in it. She holds the rim beside both little writing nibs."],
 ["The upper box candle","A long clean candle serves the private counter. The small pilot at the jamb stays alight out of the draught."],
 ["Pierced candle hood","There is a ring of tallow inside the little brass hood. The holes are shielded on one side."],
 ["Jamb pilot","The short wick lives in a thumb-sized shelter. The landing flame can be taken from it."],
 ["Mill-stair lamp","Sera holds the lamp near the next wet tread. A small reflection marks how far its light reaches."],
 ["Leda’s relief key belt","Every purse has a separate key. Leda won’t put the belt on the counter in front of the people whose money keeps it there."],
 ["Wax spill in the first lamp","Sera has left the lit spill against the first saucer. Across the dark step the mill hand feels for the stone with one foot."],
];
export const payWords=k=>fittings[k-2700];
export const payAxis=k=>k===2712?"x":null;
const endings=["","Sera folds Leda’s copper into her burnt hem. “There’s enough for two little wicks. I’ll put the second one where the step goes down.” Leda leaves her poor purse open.",
 "The flame stays straight inside the hood. Sera carries the reserved light to the lower stair. Across the empty counter Leda finds the first keyhole with the side of her thumb."];
export const outcome=i=>endings[i];
function stair(s,k){
  if(!s(10))return fittings[k-2700][1];
  if(s(29)>=1)return "The mill hand sets his sack down with both feet on the lower tread. Sera leaves the landing light in its place.";
  return "The mill hand puts one shoe into the light and lets the sack settle against his shoulder. Sera waits for his other foot.";
}
function saucer(s){
  if(s(3))return "Leda takes her key belt off. “I heard my own desk twice.” Sera holds out the burnt piece of wick. “Will that light the stair?”";
  if(s(2)&3)return "A stroke stays on the little strip while the grain settles. Sera tips her saucer so that Leda can see the middle.";
  return "Sera rubs one thumb around the bright inside of the brass. The other thumb she keeps over her scorched knee.";
}
function result(s,k){
  if(k===2712||k===2714)return stair(s,k);
  if(k===2709 && s(6)<.45)return "The draught took the bare wick. Sera smells it before Mara brings it near. The little flame at the jamb is still alive.";
  if(k===2710&&s(5))return "The pierced hood seats over the long box candle. A narrow tongue of light falls across Mara’s wrist.";
  if(k===2701&&s(23)>960)return "The practice money comes up white in the gritty reject pocket. Sera keeps her palm open beside it.";
  if(k===2708)return saucer(s);
  return "";
}
function afterWork(s,k){
  if(k===2708&&s(7)>.24)return "Sera left her scoured saucer on the hook. Its worn centre reflects the place where her hand used to be.";
  if(k===2713&&s(3))return s(30)?"There is a little light across the thirty purse mouths now resting on the oak. One has its lining turned out.":"Leda passes her thumb over all thirty keyholes. The box lamp no longer throws a light along the polished rail.";
  if(s(4)&&![2709,2710,2712,2714].includes(k))return outcome(s(4));
  return "";
}
export function payObservation(w,k){
  const s=w.paytube_get;
  if(!s)return "";
  const settled=afterWork(s,k);
  if(settled)return settled;
  if(!s(0))return "Leda keeps one finger on the lip of the private drawer. The box-office mirror still has its other face.";
  if(s(22)===5||s(25)===5)return "A rim shows across the throat where the felt caught it. The two women can see the same piece waiting in the dark.";
  return result(s,k)||payWords(k)?.[1]||"";
}
