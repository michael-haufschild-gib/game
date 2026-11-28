import { seatOutcome } from "./office.js";
const fittings=[
  ["Irene’s relief ticket","The corner has been clipped once. “For my neighbour,” Irene tells the clerk. “I've got my own two feet.”"],
  ["Partition’s hauling chain","The green upper sash and the common board move in opposite directions. One repaired lath shows through both windows."],
  ["Loose reservation stub","The hanging brass has shed a stub. Light goes right through its clean face. There is no seat number on it."],
  ["Seatmaker’s cleat shoe","The short wedge fits the notch under the chain where both rails become level."],
  ["Service landing cleat","A bright line in the timber takes a moving board at half-travel."],
  ["Partition’s turning tail","The slack end of a swivel lets the board turn on its narrow face while the cleat takes its weight."],
  ["Riveted seat tongue","The patched lath and a bent iron tongue are fixed to the same board. A shoe has polished the timber beyond the brass."],
  ["Near upholstery peg","A button of dark wood passes through the upholstered back into the seat cheek."],
  ["Far upholstery peg","The second peg is cut from pale ash. It takes the opposite frame upright."],
  ["Slatted seat purchase","The oak handhold travels across the landing. The two support rails run away from the same patched slat."],
  ["Outer stud","A brass stud with a head large enough to pass a loaded bench's forward eye."],
  ["Public fare hook","Irene holds one right to a seat. The private guarantee costs thirty pence. The carter gets one penny for taking the risk."],
  ["Pilot’s working stroke","The pilot gives one gentle loading stroke. Lena is watching the floor, her good hand on the rail."],
  ["Shared aisle bracket","The top bay's stud can go through both the seat eye and this fixed cheek."],
  ["Patched seat lath","The same lick of red paint crosses the repair at both windows. It travels on one length of chain."],
  ["Irene’s borrowed stick","Lena's fingers catch the worn thumb groove. Irene is carrying her washing with the other hand."],
  ["Seatmaker’s telltale","A small iron telltale has the rub of the working quarter-stroke in it. The clerk can feel the heel of a correctly seated pan from here."],
  ["Half-travel scratch","A handspan of rail flattens out here. The shoe will take the board's weight when they both stand still."],
  ["Counter stool","The clerk lends his own three-legged stool. Lena feels its three unshod feet before she sets her weight on it."],
  ["Place at the standing rail","There is room at the front for a cloth stool. It has little purchase on the polished oak."],
];
export const seatWords=k=>fittings[k-2100];
function furniture(k,f){
  if(f(20))return seatOutcome(f(20));
  if(f(19))return "The board ran down to the stop as soon as Lena bent her good knee. She caught the rail. “Now imagine doing that in the dark.”";
  if(f(13)>0)return "Lena asks the clerk to let go. She tests the plank herself, her stiff leg out beyond the edge.";
  if(f(31)===1)return "The common bracket bears both cheeks of the bench. The reservation still hangs on its own hook. Lena's straight foot has a clear run.";
  if(f(31)===2)return "Both pegs are out. The bare seat rests on the lower rollers. Irene has made room on the end nearer the desk.";
  if(k===2107 || k===2108)return "The padded back is held by two separate pegs. With one end loose it catches the other upright.";
  return "At the outer bay the stud takes an upholstered seat. There is only room for the bare laths to pass through the counter.";
}
function signal(f){
  return f(20)===1?"A grubby handprint in glove leather catches on the polished end of the indicator. The carter reads the long stroke. “Common rail's been carrying somebody.”":
    "The short wire taps the sill. From below comes the knock of Irene's stick against the basket. The empty upholstered back goes overhead on a passenger's shoulder.";
}
function readTag(f){
  return f(8)?"The same place travelled with the board. The thirty-penny guarantee and the public relief charge both hang where the clerk can see them.":"The old tag is riveted to the repaired lath. The loose reservation stub lies on the other side of the counter.";
}
export function seatLine(w,k){
  const f=w.seat_get;
  if(k===2116)return signal(f);
  if(k===2100 && f(3))return "The clerk puts Irene's ticket on the paid hook. “I took her fare. I never promised her which end.” Lena leans on the borrowed stick.";
  if(k===2101)return f(4)>0?"The private chain closes the bench. A clean slip slides through the throat of the brass, down to the other side.":"The patch moves with the chain. Beneath the grille the length of the public bench changes in the opposite direction.";
  if(k===2103)return f(6)?"The cleat bears the axle. There is a little slack in the swivel tail.":"The wedge draws a long pale scrape beside the half-travel scratch. Lena puts her hand against the moving board.";
  if(k===2106)return readTag(f);
  if([2107,2108,2109,2110,2112].includes(k))return furniture(k,f);
  return seatWords(k)?.[1]??"";
}
