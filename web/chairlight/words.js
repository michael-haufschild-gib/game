const fittings=[
  ["Worn west stair latch","The brass turns in its socket. Boot heels have cut a groove down under the desk."],
  ["Worn east stair latch","A thumb plate at the top of the return. The steps meet the same floor at both ends."],
  ["Cheek of the official opening","The brass is smooth where the witness held his cheek. An oak edge breaks the view."],
  ["Lower brass cheek","Greasy fingerprints on the low brass. Somebody has stood here a long time."],
  ["Back of the witness chair","The chair back takes the weight of Silvio’s coat. Mara can feel him breathing."],
  ["Keeper in its groove","The round end fits beneath the socket when the clerk takes his weight off the cushion."],
];
export const chairWords=k=>fittings[k-3000];
function bearingLine(f,k){
  if(k===3002&&(f(1)&1))return f(18)?"Four knuckles on the rail. Mara can see daylight above the keeper.":
    "The lamp is still clear of the oak. From the chair there is only the back of the strip.";
  if(k===3003&&(f(1)&2))return f(0)===1?"Four knuckles. The man shifts his thumb. Up there, Silvio’s coat has hardly stirred.":
    "The little finger stays outside the rail as the man turns his wrist. Above her the clerk closes his book.";
  return chairWords(k)?.[1];
}
export function chairLine(w,k){
  const f=w.chair_read;
  if(k<=3001)return f(2)?"The latch lifts. The floor runs downhill under the desk, then up the opposite stair.":
    "The tread meets the upper floor. Mara puts her hand on the worn cheek again.";
  if(k===3002||k===3003)return bearingLine(f,k);
  if(k===3004&&f(0)>=2)return "Mara presses the hollow in the chair back. Silvio gets to his feet. The clerk comes round by the arm.";
  if(k===3005&&f(0)===4)return "The keeper takes the bar. The clerk settles again. The man’s fingers are still in the light.";
  return chairWords(k)?.[1];
}
