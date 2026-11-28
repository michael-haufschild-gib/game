function cover(w) {
  switch(w.meter(9)){
    case 1:return "The felt has caught on the high mouth. Its red tongue is pinned against the brass. The low mouth is still open.";
    case 2:return "The felt has closed the low mouth. Its pale tongue lies flat. Above it the red tongue hangs free on the return pipe.";
    default:return "The felt has come away. Both silk tongues hang clear of the brass mouths.";
  }
}
function mouth(w,upper) {
  const closed=w.meter(9)===(upper?1:2);
  if(upper)return closed?"The red tongue is caught under the felt. Mara can trace the high pipe back into its own chest.":
    "The red tongue hangs free. The high pipe turns back into the chest that feeds it.";
  return closed?"The low mouth is plugged. A pale strip of silk is pinched between the felt and the pipe from the desk.":
    "The pale tongue hangs free at the low mouth. This pipe comes up from under the writing desk.";
}
function registration(w) {
  if(w.prop(1,4)!==2)return "The two paper guides are empty. A narrow glass above them faces the bed of the drum.";
  if(w.prop(2,4)===2)return "Both hammer dents meet under the reader. In the glass the desk nib sits above the red loop. The brass carrier still runs from left to right.";
  const direction=w.meter(20)<w.meter(5)?"left":"right";
  return "The hammer tore a V in each paper. In the glass the tear in the desk paper lies to the "+direction+" of the tear in the house paper.";
}
function lastPass(w){
  if(w.meter(15)<=.4)return "The needles reached the far end. Neither paper has the common hammer tear.";
  if(w.meter(9)===2)return "The red tongue stirred on its return pipe. The pale tongue at the writing desk never lifted. The hook is still through its eye.";
  if(w.meter(9)===0)return "Both mouths spoke into the loft. The red tongue moved as well as the pale one. The hook still bears the gauze.";
  if(w.prop(2,4)!==2)return registration(w)+" The hook still bears the gauze.";
  const knock=w.meter(11),last=w.meter(13);
  if(last>=0 && last<knock)return "The nib scraped twice before the hammer struck. Behind the drum the belt crosses itself. The hook still bears the gauze.";
  return "The pale tongue caught the knock. The two strokes under the writing desk have scarcely marked the paper. The hook holds.";
}
export function afterBellBarrier(w){
  if(w.meter(3))return "The hook stands clear. The painted promise hangs low beside the drum.";
  if(w.prop(5,6))return "The little hook has lifted out of the flax eye. The eye hangs open at hand height beneath the painted gauze.";
  if(w.prop(1,4)!==2)return "Mara feels the brace through the flat. Back in the loft the gauze is hooked fast beside the empty drum.";
  if(w.meter(0)===1)return lastPass(w);
  if(w.prop(4,4)===2)return "The flat holds. The needles are still travelling over the papers.";
  return "The hook still goes through the flax eye. Beside it the two feelers stand at the near end of the papers.";
}
function bearing(w,id){
  if((id===9)!==Boolean(w.meter(8)))return "Mara puts her thumb on the bare wheel. There is room on its rim for the loose leather belt.";
  return w.meter(8)?"On this wheel the two runs of the belt pass clear of each other.":
    "The leather crosses itself between this wheel and the cylinder. One edge has polished a dark stripe across the other.";
}
export function drumContact(w,p) {
  switch(p.id){
    case 0:return cover(w);
    case 2:return registration(w);
    case 4:return w.prop(1,4)===2?"The wheel takes both papers past the teeth. The small glass over the cradle faces their torn edges.":
      "The teeth on the broad cylinder are bare. A narrow glass looks down at the two paper guides.";
    case 5:return afterBellBarrier(w);
    case 6:return mouth(w,true);
    case 7:return mouth(w,false);
    case 8:case 9:return bearing(w,p.id);
    default:return "";
  }
}
export function afterDrum(w,id) {
  if(id===0)return cover(w);
  if(id===2)return registration(w);
  if(id===1 && w.prop(1,4)!==2)return "The doubled strip still hangs loose. The teeth round the broad cylinder are bare.";
  if(id===1 && w.promptwalk_read?.(13)===2)return "The house lozenge is pressed in both margins. Each paper has a little tear where the hammer fell.";
  if(id===1)return "Two stitched papers lie side by side under the teeth. The same blow tore the edge of each.";
  return w.meter(8)?"The two stitched margins wind in the same direction now.":
    "One stitched margin winds toward the needle. The other runs away from it.";
}
