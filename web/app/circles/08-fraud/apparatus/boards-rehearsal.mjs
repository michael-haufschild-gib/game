// Room 55. Mara seats the three scraps at the tear under the raking lamp, rubs
// one face of the fold twice, turns it to rub the other face, then sets both
// boards on their pins before bringing the lamp low across the far desk.
// Returns what the press showed at the two points where a player could stop.
export function exposeBothBoards(bound) {
  bound.dock(0,9);
  bound.dock(1,9);
  bound.dock(2,9);
  bound.move(3,341,406);
  bound.move(5,560,362);
  bound.move(5,429,362);
  const sameFace=bound.play.snapshot().progress;
  bound.move(4,554,374);
  bound.move(5,560,362);
  bound.dock(6,10);
  bound.dock(7,11);
  const flatLight=bound.item(8).interactive;
  bound.move(3,599,406);
  bound.proof(8);
  return {sameFace,flatLight};
}
