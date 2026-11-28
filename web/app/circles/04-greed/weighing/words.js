const materials=[
  ["Left bronze pan","Its outer ear hangs below a sliding hook. Someone nicked the beam on either side of the pivot."],
  ["Right bronze pan","A thumb has polished the outer ear. The hook above it travels along the beam."],
  ["Tare slug","Under its brass foot, a single long scratch crosses the other graduations."],
  ["Patrons’ box","The gilt lid carries a pair of cherubs. There is a second seam near the foot of the box."],
  ["Neri’s three bowls","One was stapled across a break. The grey one has a chip. The little ochre one carries two blue thumbprints."],
  ["Fold in the false drawer","There are lines of ink on the folded slip. Its corner lies in a shallow runner."],
  ["Balance beam","A long tongue is pinned to the beam. The little brass fork behind its tip stands still."],
];
export function weighingWords(p){return materials[p.id];}
function comparison(w){
  if(w.meter(13))return "The empty tongue stood at the cut. With both hooks equally far out, Neri’s three bowls brought their pan lower. Mara can put her name to that.";
  if(!w.meter(14))return "The hooks hang at different distances from the pin. “You could make either of us the heavy one like that,” says the man on the left.";
  if(!w.meter(15))return "The brass slug stands away from its scratch. One of the men is taking up that difference in his shoulder.";
  if(!w.meter(16))return "The tongue is still travelling. The men wait for the ropes to come to rest.";
  if(!w.meter(8))return "“How did she hang empty?” the porter asks. The long tongue has to find the centre of the fork with both pans clear.";
  if(w.prop(3,4)!==2 || w.prop(4,4)!==2)return "The two empty pans hung level here. The ledger gives a weight for the box and for all three bowls together.";
  return "The bronze is taking the load. The men watch the tongue.";
}
export function weighingContact(w,p){
  if(p.id===5)return (w.meter(13)?"":"The runner has drawn out a fold of paper. ")+comparison(w);
  if(p.id<3 || p.id===6)return comparison(w);
  return materials[p.id]?.[1];
}
export function weighingPlacement(room,w,id){
  if(room!==21 || id>4)return "";
  if(id<3)return comparison(w);
  const seated=w.prop(id,4)===2;
  const placed=id===3?(seated?"The gilt box sits inside the left sling.":"The box rests on its own board."):
    (seated?"Three bowls settle into each other above the bronze.":"The little ochre bowl knocks once against the grey one on the bench.");
  return placed+" "+comparison(w);
}
