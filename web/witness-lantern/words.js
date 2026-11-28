const fittings=[
  ["Dividing gate","The short handle swings across the fork between the two channels."],
  ["Inlet sluice","A vertical bar opens under the boat."],
  ["Lantern hood","The hinge points toward the muslin. Two cut figures show through the glass."],
  ["Knotted service cord","A tight eye finishes the cord below the knots."],
  ["Stitched blue cuff","A red thread turns across a crease in the blue cloth."],
  ["Flood gauge","A pale groove runs beside the cuts in the upright."],
  ["Witness ferry","Two pierced boards stand on the same boat. One is farther from the wick."],
  null,
  ["Oilskin packet","A brass pin has left a little green stain at one corner."],
  ["Brass paper clip","The lip of the spring stands away from the gauge."],
];
const opened=["Pinned rubbing","The oilskin folds back from the upper-left corner. The spring grips the paper."];
export function witnessWords(p){
  if(p.kind>=900)return null;
  return p.id===8 && p.state===2?opened:fittings[p.id];
}
