const dryText=[
  "Her nail follows the last downstroke into a hook. The first strip reads ALL CLEAR?",
  "Another nib began WA on the lower rule. A darker stroke crosses the two letters.",
];
function ocular(w){
  if(w.meter(3))return "Through the horn Mara can still raise the writing. On the pinned paper the question and the cancelled beginning stay apart.";
  if(w.meter(18))return "At the leather lip Mara sees two cuts on the bare bed. The hook ends the upper cut. The diagonal lies below.";
  if(w.meter(1)<.615)return "Her cheek touches the leather. The water is below the mineral ring. The shallower hook is already close to the bare cut.";
  if(w.meter(1)>.705)return "Her cheek touches the leather. The ring is under water. Both marks stand higher than their chipped outlines.";
  if(!w.meter(19))return "The meniscus meets the old lime. Through the eye a brass edge cuts into the question hook. The slit has travelled away from the rubbed place.";
  return "The whole question hook fits the upper nick. There is another stroke beneath it. Mara folds the brass witness over both images before lifting her cheek.";
}
export function folioContact(w,p){
  if(p.id===10 && p.kind===543)return ocular(w);
  if(p.kind===524 && w.meter(3))return "ALL CLEAR? Beneath it, WA crossed out. The question had reached this desk. No answer had gone back.";
  if(p.kind===524)return w.meter(7)?"The brass witness holds the wet reading. There are two broken rules to finish on the dry table.":"The little brass witness is open. A leather eyepiece faces west under the split rail.";
  if(p.kind===523 || (p.kind===535 && p.id===7))return "A lime ring runs all the way round the jar. Above the desk the same double cut appears on the drain staff.";
  if(p.kind===522 && w.meter(18))return dryText[p.id-3];
  return "";
}
function inletPlacement(w){
  if(w.meter(18))return "The last bead leaves the bed. Two knife cuts are visible in the dry letterpress.";
  if(w.meter(2)>.94 && Math.abs(w.meter(8)-.509)<.037)return "The two streams keep running. The water settles against the old ring and stays there.";
  return w.meter(17)>.02?"Water runs from beneath the jar. The lower letters stay under after the upper hook clears.":"The inlet wets the deep end first. The mineral ring stays on the glass.";
}
function stripPlacement(w,id){
  if(!w.meter(18))return "Water still separates the ink from its dry cut. The strip leaves its charred end showing.";
  const fitted=w.prop(id,4)===2;
  return fitted?dryText[id-3]:"The brown fibre ends short of the torn rule. There is a piece of its edge on the slate.";
}

export function folioPlacement(scene,w,id){
  if(scene!==39 || id<0 || id>4)return "";
  if(id===0 || id===1)return inletPlacement(w);
  if(id===2)return "A shutter travels with the slit. Below it the upturned leather is polished across one brow.";
  return stripPlacement(w,id);
}
