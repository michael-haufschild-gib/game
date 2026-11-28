const pieces=[
  ["Strip with a grey comma","A faint grey comma crosses the paper above its free end."],
  ["Strip with a black upright","There is a short blunt mark on the dry paper. A cord runs over a wheel to its left."],
  ["Pasted corner","A city clerk has ruled the flourish as one hand. The lower corner of the sheet has a double thickness."],
  ["Copyists’ master","The lower sheet is fast to the trestle at its left edge."],
  ["Brass paper peg","A polished peg stands above and to the left of the pages."],
  ["Wash trough","The water reaches the felt pad on the lip. Two paper strips hang over the bath."],
  ["Wetting pad","A little pad of folded linen holds water between its layers."],
];
export function inkWords(p){return pieces[p.id];}
export function inkContact(w,p){
  if(p.id<2){
    if(w.meter(9+p.id))return "The water reached the mark itself. The whole end is grey. A clean length waits above the wheel.";
    if(w.meter(7+p.id)>.72)return p.id===0?"The grey ink travelled with the wet edge. There is a faint tide above the old comma.":
      "The water climbed past the upright. The black ink stays where its writer put it.";
  }
  if(p.id===3 && w.meter(14))return "Three separate hands lie under the lifted fold. On the spares Mara can still test which ink will travel in water.";
  if(p.id===2 && w.meter(13)>.55)return "The wet edge yields between her fingers. The grey flourish is on the thinner leaf.";
  return pieces[p.id]?.[1];
}
export function inkPlacement(room,w,id,aim){
  if(room!==51 || id>6)return "";
  if(id===6){
    if(w.meter(16))return "The pad rests against the doubled edge. A dark crescent is spreading from Mara’s thumb.";
    if(w.meter(18))return "The linen touches the water in the trough. Water is drawing through its folds.";
    return "The little roll stays where Mara put it. The two sheets still lie on the trestle.";
  }
  if(id===2){
    if(w.meter(14))return "The city’s flourish hangs on the peg. Under it someone drew a fish. Beside it are a cross and one straight stroke.";
    if(w.meter(13)<.46 && (w.meter(12)>.03 || aim?.x<663))return "Both sheets buckled under Mara’s thumb. When she lets go the pasted corner lies flat again.";
    return "She lets go of the fold. The loose paper settles back over the marks.";
  }
  return inkContact(w,{id});
}
