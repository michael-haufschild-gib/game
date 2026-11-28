function pin(w) {
  if(w.save(2))return "Mara can feel the eye through the top of the stop. Its foot goes straight down into the little well.";
  const gap=w.meter(4)-w.meter(5);
  if(Math.abs(gap)<9)return "The dark V falls into its bright mate. Between the two points Mara can feel a loose pin in the rail.";
  return gap<0?"The dark V from the bench falls short of the bright cut in the rail. It rolls with the wheels.":
    "The dark V has gone past the bright cut. A sliver of brass shows to the left of its point.";
}
const pinBelow = "The loop holds the eye. There is still a length of wet iron in front of the bench wheel.";
const pinClear = "The cork has drawn the iron clear. The wheel can pass underneath the end of the pin.";
function float(w) {
  if(!w.save(3))return "A cord hangs from the cork. When the water rises the empty loop comes up with it.";
  return w.meter(9)<39?pinBelow:pinClear;
}
// The water keeps moving after Mara takes her hand away. Another person's
// words, or an inspection of another fitting, take precedence over this sight.
export function followRowFloat(j) {
  const said=j.narrative;
  const prior=[pinBelow,pinClear].find(line=>said.endsWith(line));
  if(!prior)return;
  const now=float(j.wasm);
  if(now!==prior)j.line(said.slice(0,-prior.length)+now);
}
function beam(w) {
  const arm=w.save(1),tilt=w.meter(7);
  if(!arm)return "The lead's rope hangs loose. The end of the loaded crossing settles below the rail.";
  if(arm===1)return "The lead hangs a long way out. With the bench on the crossing the right end still stands proud of the fixed rail.";
  if(Math.abs(tilt)>.045)return "The lead is tucked close to the pivot. As the bench bears down the two timber ends draw level.";
  return "The bench's weight on the short arm brings the two worn rail ends level. The wheels can run across the join.";
}
function bench(w) {
  if(w.prop(6,6))return "The last wheel clears the join. Under the raised seat a roll of damp paper has fallen open.";
  if(w.meter(8))return "The wheel is tight against dry iron. Below the jam a water stain runs from the feed pipe to the foot of the stop.";
  if(w.prop(0,1)>=590)return beam(w);
  if(w.save(2))return float(w);
  return pin(w);
}
function feed(w) {
  return w.save(4)>.15?"Water runs down the feed pipe into the pin well. A wet line creeps up the cork. "+float(w):
    "There is a black water mark halfway up the well. The feed pipe goes back to the dry slide under Mara's hand.";
}
const readings=[bench,pin,beam,beam,float,feed,bench,beam,beam];
export const rowContact=(w,id)=>readings[id]?.(w)??"";
export const rowPlacement=(room,w,id)=>room===6?rowContact(w,id):"";
export const rowBarrier=w=>"One bench is missing from the row by the exit. "+bench(w);
