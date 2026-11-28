const choices=[
  ["reed",120,"Crease the girl’s ticket along the worn reed groove",
    "The girl rolls a long reed over the groove. She lets the usher hold it while she tries the low note again."],
  ["fiddle",182,"Turn the little paper bow in the other seat groove",
    "The usher offers his left thumb. The girl turns the bow over it. This time the little player faces her."],
];
export function seatFolds(state,house,j){
  if(!j.drama.visits.has("punch") || !j.drama.finished(6) || !j.drama.finished(2))return;
  const earlier=j.drama.book.get(2)[2];
  state.earlyFold=house.fold??earlier;
  state.extra=null;
  state.marks=choices.map(([kind,x,label],i)=>({id:"fold.seat."+kind,x,y:394,option:i,
    role:i?"usher":"child",label,fold:i}));
}
export function refold(house,j,active){
  const i=active.mark.fold;
  if(!Number.isInteger(i))return false;
  house.fold=i;
  j.line(choices[i][3]);j.input.focus=-1;
  j.evidence.record(2,"storyActions");j.store();return true;
}
