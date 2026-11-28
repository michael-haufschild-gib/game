const fittings=[
  ["Ice-landing service latch","Hobnails have worn the lower edge of this door. The stair runs behind the kitchen glass."],
  ["Press-side service latch","The same hemp line disappears behind the door. The sill is level with the working boards."],
  ["Back line of the lamp carriage","A brass thimble closes on a red stop. The line runs over the carriage that faces the kitchen."],
  ["Wet edge of Lucia’s proof","Four comb marks straddle the damp margin. The fourth mark turns under, short of the little hook."],
  ["Proof drying hook","The turned end is level with the last tooth of the comb. No weight hangs from it."],
  ["Kitchen glass","A spoon handle projects from the back of the brown shoe. Lucia uses it to work the packing down without wetting her fingers."],
];
export const daylightWords=k=>fittings[k-2500];
function rail(w){
  if(w.daylight_get(6))return "The running line hangs against the stop. On the other side of the iron, the press has the light.";
  if(w.meter(9)===0)return "The line runs freely. No light follows it. Through the low opening Mara sees the empty iron ring of the lamp lift.";
  if(w.daylight_get(5))return "The proof bears on the hook. The thimble has passed the red whipping. The rest of the line runs to the wax.";
  if(w.daylight_get(3)<.08)return "The little kitchen takes back the light. Damp comes up through the felt and the top corner begins to turn.";
  return "The spoon loses a line of amber. On this side a narrow stripe of the same colour warms the four teeth.";
}
function corner(w){
  if(w.daylight_get(5))return "Mara takes her thumb away. The corner stays on the hook. A spring goes down on the other side of the boards.";
  if(w.daylight_get(8))return "The fourth tooth is level. The turned end of the hook is just behind Mara’s thumb.";
  return "The corner rolls itself out of her thumb. The last comb mark disappears under the wet paper. Nothing on the kitchen side has fallen.";
}
export function daylightLine(w,k,site,j,placed){
  const inside=w.daylight_get(0)===site;
  if(k===2500||k===2501)return inside?"The floor runs down behind the boards. A worn tread comes up again at the other end.":
    "Mara closes the latch. She can still feel its cold print in the heel of her hand.";
  if(k===2502&&placed)return rail(w);
  if(k===2503&&placed)return corner(w);
  if(k===2505)return atGlass(w);
  return daylightWords(k)?.[1];
}
function atGlass(w){
  if(w.daylight_get(6)>0)return "Somebody once drove that nail in crooked. There is no one at the table to tell.";
  if(Math.max(w.daylight_get(4),w.daylight_get(14))<.05)return "Mara sees the backing of the glass and a line of pins around its edge. The warm room needs the travelling light.";
  return daylightWords(2505)[1];
}
