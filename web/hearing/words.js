const parts=[
  ["Petition warp handpiece","The handpiece pays out a line to the little boat released from the masks. The mill stream tightens the standing part."],
  ["Low-quay running lead","The knots move on the same towline that comes from the register. A worn turn in the middle of the line passes beside two speaking openings."],
  ["Ink-chest cradle","“Keep the lid above the water.” Ilda has promised the women here that she will enter their addresses in their own words. Remi is trying to see his mother past the lid."],
  ["Hearing-chair foot","Both arms of the presiding chair drive the backs of little speaking openings. The long iron foot will turn the pair toward the punt or the low step."],
  ["Boarding fork","The long wooden fork swings down to the black pin on the gunwale. Wool from Ada's hem has caught in its edge."],
  ["Brass speaking opening","The opening shows the official's red cuff and an edge of white paper. The other opening is riveted to the back of the same chair."],
  ["Petitioner's pen rest","The pen runs into an empty ruled line. The officer has written ‘disturbance between petitioners’ over the two columns."],
];
export const hearingWords=k=>parts[k-2200];
function ink(f){
  if(f(17))return "The chest pitches forward. An iron heel catches it. Under that roller there is a boat-shaped space full of water.";
  if(f(4)===1)return "The chest goes into the dry rack. Remi has a place on the empty end of the seat. Ilda takes a cake of ink out of the lid.";
  if(f(4)===2)return "The heavy bow settles. Ilda runs a thumb under the lid. Remi looks down at the hollow where the gunwale meets the second step.";
  return "Remi follows the lid with his eyes. Both people are still pointing at the red chair.";
}
function hearing(f){
  if(f(0)===5)return f(1)===1?"Ada smooths the towel across her knee in the punt. “Willow Court. Below the platform.” On shore Ilda adds those three words. A flat oar goes up for Remi.":
    "Ada gives her address from the low quay. “Two windows, if you got onto the other person’s chair.” Ilda writes it on the chest in the boat. Blue paper has stuck to the slat under Remi’s shoe.";
  if(f(0)<4)return "The official sees two raised hands and writes ‘against each other.’ Under the platform the mouths of both speaking holes are turned to him.";
  return "The clerk has his pen ready. At least one speaking hole still shows a strip of wet canvas in front of the witness.";
}
function opening(f,site){
  return f(site===30?12:13)>.5?"The moving rain hood cuts across the opening. The official’s cuff disappears. The pointing finger stays where it was.":
    "The opening shows one red cuff. Ilda and the child are looking towards the same writing hand.";
}
export function hearingLine(w,k,site,j,placed){
  const f=w.hearing_read;
  if(k===2206)return hearing(f);
  if(k===2205)return opening(f,site);
  if(!placed)return hearingWords(k)?.[1];
  if(k===2202)return ink(f);
  if(k===2204)return f(16)?"The fork bears on the gunwale. Ada tries the end with her own foot.":
    "The board has swung clear. The river draws the wet hemp straight.";
  if(k===2203)return f(5)<.32?"Through the slots both stool backs now face the punt.":"The mouth on the low quay comes into the cut in the chair back.";
  return hearingWords(k)?.[1];
}
