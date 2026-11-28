import { bar,oval } from "../../../scenery/kit/contact-surfaces.js";
const entries=[
 ["Rocco’s offered hand","A little shelter key knocks his waistcoat. His good hand opens. His weight has made a hollow in the ticking."],
 ["Downhill bedpost","A red loop is tied beneath the knob. There are two fresh wheel tracks below it. Agnese loosens one turn of line."],
 ["Flat in the caster channel","The wheel has polished the first slope. Halfway down there is a level place as wide as Mara’s boot."],
 ["Two falls of the shelter line","Two lengths of hemp reach round the low bedpost. The handle can run either way along the hatch."],
 ["Stops at the shared hatch","Two iron cups take the wheels. The rail on the bed behind meets the rail on the truckle at this stop."],
 ["Agnese’s tea cup","The chipped cup stands in a ring. A line of tea has dried close to the brim. No one has had time to drink it."],
 ["Agnese’s empty hand","Agnese has taken off one shoe. Her other hand is open. “I have been up since this time yesterday.”"],
 ["Cup handle through the hatch","The water shelf is worn bare where hands have come in from the street."],
];
export const truckleWords=k=>entries[k-4000];
const seeking="The front wheels go quiet. Rocco slides his hand along the ticking and tests the lower board with his cane.";
const braked="His good foot is down. Without his weight on the ticking the post rises into Mara’s hands. Agnese uncurls her fingers.";
const recoiled="The wheels kick. Rocco sits hard. The cup rattles in its ring and a brown stain spreads over his ticking. Agnese has the line.";
export function casterCue(j,s){
  if(s.event!==2&&s.event!==4)return;
  if(j.input.room!==45 || Math.abs(j.trail.x-(46*960+s.x))>108)return;
  const explaining=j.narrative===seeking || j.narrative===entries[1][1] || j.narrative==="Downhill bedpost in hand.";
  if(j.input.action?.kind===4001 || !j.input.action&&explaining)j.line(s.event===2?recoiled:braked);
}
function descent(f,k){
  if(k===4000&&f(0))return "Rocco turns Mara’s palm down against the bedpost. “If you’ve hold of me, who’s got the bed?” His cane finds the lower board.";
  if(k===4001&&f(7))return recoiled;
  if(k===4001&&f(4)===1)return braked;
  if(k===4001&&Math.abs(f(1)+46)<7)return seeking;
  return "";
}
function placingCup(f){
  if(f(8)===1)return "Agnese slips the handle through the hatch loop and lies down with her arm there. Rocco draws his own bed alongside.";
  if(f(8)===2)return "Agnese lies down behind the screen. Rocco takes the cup back to the hatch. He feels for his high bed with the back of his knee.";
  if(f(12)===5)return "The cup goes back in its wooden ring. Agnese keeps her hand out.";
  return entries[5][1];
}
export function truckleLine(w,k){
  const f=w.truckle_read;if(!f)return truckleWords(k)?.[1];
  if(k===4005)return placingCup(f);
  if(k===4007)return f(8)===1?"Agnese comes awake at the first knock. Rocco takes the cup before she has sat all the way up.":"Rocco comes down from his bed to reach the shelf. Agnese’s open hand stays on her pillow.";
  if(k===4003&&f(18)===2)return "The last wheels clear the screen. The sound here is the little pull of canvas on the rings. Agnese has shut her eyes.";
  return descent(f,k)||truckleWords(k)?.[1];
}
export function truckleDistance(p,_props,x,y){
  const q=[x-p.x,y-p.y];
  if(p.kind===4001)return bar(q,[-1,-5],[0,8],4.5);
  if(p.kind===4003)return bar(q,[-6,1],[6,-1],3.6);
  if(p.kind===4002||p.kind===4004)return bar(q,[-6,1],[6,-1],3);
  return oval(q,0,0,p.kind===4005?8:6.5,p.kind===4005?6.2:5.3);
}
