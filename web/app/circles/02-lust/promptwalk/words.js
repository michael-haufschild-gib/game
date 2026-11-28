const objects=[
  ["Felt door shoe","A polished arc ends in felt. The shoe slides along its rail. A wire goes from its heel to the edge of the swinging leaf."],
  ["Door hauling lead","The leather handpiece turns the door. A folded corner of the printed announcement brushes a pencil on its way round."],
  ["Sooted cuff slip","The folded corner has left a hook in the soot. The landlady holds her sewing rest ready. Her lodger offers the other side of his sleeve."],
  ["Landlady’s sewing rest","“His niece ought to know who did that cuff.” The patch is much darker than the rest of the coat. She draws the two pieces together with a thimble."],
  ["Lodger’s wedding cuff","“I’ve never been on a wedding card before.” He holds out the good side of his sleeve. His thumb is almost through the lining."],
  ["Bridge of the writing needle","A sprung bar touches the underside of the desk. Its heavy foot bears a broad dent. The slant brace carries two fine scratches."],
  ["Split-paper carriage","One hammer crosses two strips of soot. The upper needle follows a cloth drive coming through the ceiling."],
];
const impressions=[
  "The folded corner of the house notice lifts towards the pencil. The far stop is still empty.",
  "The felt caught the door before the page had passed the pencil. The corner is still folded. There is hardly a mark on the slip.",
  "The door hit the jamb. A broad stroke goes through the paper and into the bench. The folded corner left a finer hook inside it.",
  "“I’m coming up.” The landlady is practising from the notice. Her needle never leaves the sleeve. The folded corner makes the same little hook after the words.",
];
export const promptwalkWords=k=>objects[k-1900];
function carriage(f){
  if(f(8))return "The same hammer has struck both strips. Only the lower strip goes on. There are two short strokes like the nib under the desk.";
  return f(7)===40?"The broad stroke falls on the hammer dent. Beyond it the lower line lies almost flat. The desk top trembles under a hand.":
    objects[6][1];
}
export function promptwalkLine(w,k,site,j,placed){
  if(!placed)return promptwalkWords(k)?.[1];
  const f=w.promptwalk_read;
  if(k===1901&&f(4))return "The door comes round. Up on the clip, the mark from the wedding cuff stays where it dried.";
  if(k===1901)return impressions[f(3)];
  if(k===1902)return ["The slip rests on its brass clip.","She turns the dark patch toward the window. The loom takes a copy of the hooked mark.",
    "He turns the patch inside his sleeve. The loom takes a copy of the hooked mark."][f(4)];
  if(k===1906)return carriage(f);
  if(k===1905)return f(5)>.67?"The brass bridge has taken the thin brace. There is a faint movement where it touches the pen desk.":
    "The heavy foot takes the bridge. One blow to the boards passes through the whole table.";
  return promptwalkWords(k)?.[1];
}
