const words=[
  ["Leather cheek rest","A face has worn the near end black. The leather can travel another shoe's length along its brass rail."],
  ["Folded green baize","A crescent is pressed into the wet cloth. One corner has a nail hole through it."],
  ["Glass stand","The glass swings inside its brass ring. A tongue along the floor connects the stand to the loose board."],
  ["Baize nail","A green thread catches under this broad nail. Rain from the box roof cannot reach it."],
  ["Clerk’s heel print","An exact outline in white. Inside it, the same heel has turned so often it has worn away the timber."],
];
export const peepWords=kind=>words[kind-2000];
export function peepLine(w,kind) {
  const free=w.peep_get(1);
  if(kind===2000 && w.peep_get(2)===2)return "Mara eases her cheek off the leather. A grown hand and a smaller one appear on the far side of the post. Neither has a face from here.";
  if(kind===2000)return "From the dark end of the rest the councillor is in plain view. The front post covers the lower crossing.";
  if(kind===2001)return free?"The baize hangs on its nail. There is clear space between the glass and its brass ring.":"The green cloth lies against the glass. Mara can feel the board turn without hearing it.";
  if(kind===2002)return free?"The dry glass hangs free in its ring. A second heel on the loose end of the board would sound all the way to the clerk’s desk.":
    "The board rocks under a shoe. A corner of green cloth cushions the glass against the rim.";
  return words[kind-2000]?.[1];
}
