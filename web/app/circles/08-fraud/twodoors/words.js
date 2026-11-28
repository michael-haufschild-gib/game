const entries=[
 ["Viola's folded customer end","Viola taps the back of the red fold. A straight black rule runs uninterrupted across the outside. Something has cut the paper from underneath."],
 ["Moro split tally","Viola says she took some of the straw. Her mother Clelia was still on the gallery bench when Viola left. The wood has two deep teeth."],
 ["Red order on the sill","Short fibres hang from two cuts in the red end. Viola steadies the corner with her sewing thumb."],
 ["Mino's turned customer end","The blue half-door lifts clear of the ground. Mino turned his order the other way so it could lie against the lower leaf."],
 ["Raso bale tie","Three rounded nicks in the binding agree with the three eyes in Mino's bolster ticket. He drove the splinters out for his lodger Piero."],
 ["Blue order on the sill","The ink says Moro-Raso. The straw lodged over the letter slot is still in one piece. No bale went through here."],
 ["Sliding bone backing","Along the back of the pasted return a pale strip is the width of a bone folder. The printer offers to hold the support while Mara takes the edge."],
 ["Pasted street bill","The bill is two pieces of rag paper stuck along one rule. The top piece lifts. When the backing feels the pull, the seam has somewhere to bear."],
 ["Leaf with two teeth","Two dark ribs run from Viola's scar on the door slip. Each ought to run clear through the loose half."],
 ["Leaf with three eyes","Three pale channels cross Mino's half. The black rule can look finished while the holes in the margin still have flat sides."],
 ["Printer's sighting square","The printer runs his thumbnail down the two broken edges. He has signed beautiful sheets with this false address on them."],
 ["Chase for two door sheets","Two narrow windows can print separate addresses from the matched leaves. Both affected homes must get an individual sheet."],
 ["Apron for a dated correction","The broad street frame has brass top pins and a linen apron below. The damaged bill can stay on the public side while a correction is made under it."],
 ["Carrier's day wheel","Each day the carter filed one notch into the projecting tooth. The handle of the next bale has four. The old bill went out before the fourth."],
 ["Correction hand press","The old bill carries one delivery. The wet leaf beneath it can show what the printer learned and which day he learned it."],
 ["Two narrow door sheets","The folded pair is light. A red door and a blue half-door face out on different leaves. Mara can turn them over at either posting shelf."],
 ["Red letter slot","The red door belongs to the Moro household. Its worn slot is just wide enough for one street sheet folded the right way."],
 ["Blue letter slot","Mino has taken his lodger's mattress into the light. He holds open the low letter slot on its blue hinge."],
 ["Next bale for the street","Two trusses make one load. Viola lifts an end. “There’s enough for her bolster. There’s enough for his.” Four fresh notches mark the next bale."],
 ["Pin above the damaged bill","Mino's fingers hold the two pieces in the old frame. The long brass pin will keep the broken rule visible above the correction."],
 ["Clelia Moro's presence sort","Viola saw her mother against the lower gallery rail. On the compositor's card two teeth mark the Moro line. It carries no account of a crossing."],
 ["Piero's presence sort","Mino saw Piero pick straw from his coat in the lower gallery. His lodger's number has the three eyes. He cannot say where Piero crossed."],
 ["Crossing unwitnessed type","This metal rises as high as the presence letters and prints “crossing unwitnessed” on the paper."],
 ["Open-field furniture","A low piece exactly fills a fate cell. The chase came with one in each row. Leave it there and the rule encloses clean paper."],
 ["Clelia's fate cell","There is a place for the strength or the limit of the testimony beside Clelia's verified presence."],
 ["Piero's fate cell","A sighting beside a gallery door can set Piero's presence. A relief delivery cannot put him in a boat."],
 ["Loaned affirmative crossing sort","The borrowed word CROSSED has a countersign recess under its foot. Neither household supplied its matching pin."],
 ["Tissue at the little chase","The two rows can print in one pull. Wood sits low in each fate cell. On the tissue, it will leave an empty space inside the rule."],
 ["Two-tooth presence row","This row takes the Moro presence sort with its two-tooth bearing face."],
 ["Three-eye presence row","This row takes Piero's presence sort with its three round eyes."],
 ["Street offcut on the public roll","The printer has pinned the two household rows where a passerby can read them in daylight."],
 ["Red posting shelf","The brass turn on this shelf lets Mara open her two door sheets and turn the other address to the outside."],
 ["Blue posting shelf","Mino leaves a forefinger under the folded corner so the two door sheets can change places."],
];
export const doorWords=k=>entries[k-3200];
export const doorAxis=k=>[3200,3203,3206,3207,3208,3209,3213].includes(k)?"x":null;
const failures=["","The broken ends strike the paper's smooth face. Viola and Mino made their marks through the fold, from the wood side.",
 "The leaf humps up with the paste still holding. The pale scar travels across the bone bed as the seam opens.",
 "The black rule runs beautifully straight. In the margin a rib runs into empty paper and a round hole ends in a hard corner.",
 "The printer holds four fingers along the notched ticket for the next bale. “I won't put this notice earlier than the people who told me.”",
 "The sort rests on a tooth instead of settling. Clelia and Piero have separate witnessed lines.",
 "A high affirmative word rocks on the absent countersign. The printer compares its torn letters with the clean rules of an open fate cell.",
 "The address shows the other house's door. A thumb catches the sheet at the lip and gives it back, still folded."];
const known=["","The two teeth close over Viola’s edge. “He tipped the whole load here. Mother’s ticking was wet. I did use some.” She takes her own paper end to the printer.","The three eyes close over Mino’s tie. “I sleep on Piero’s bed now. I turn it every morning. If he comes back, there’ll be an even place.” He takes his order to the shop."];
export function rowLine(s){
  const terms=["","crossing unwitnessed","fate left open","unsupported"];
  return "Clelia Moro — seen in the lower gallery, "+terms[s(21)]+". Piero, Mino Raso’s lodger — seen in the lower gallery, "+terms[s(22)]+".";
}
const possible=[[],[3201,3204],[3207],[3210],[3214],[3220,3221,3227],[3227],[3216,3217]];
function benchLine(s,k){
  if(k!==3206&&k!==3207)return "";
  if(!s(5))return "The printer has put an old street bill under the cord. “I copied that address onto both editions. You may see it when the pair comes off the press.”";
  if(s(2)!==3)return "Viola and Mino each had a customer end. The printer has left two places for them against the paste seam.";
  if(s(3)<.999||s(4)<.999)return "A customer leaf is still coming up the street. The printer has set the bone against the first edge.";
  return "";
}
function placedLine(s,k){
  if((k===3230||k===3227)&&s(24))return rowLine(s);
  if([3201,3202,3204,3205].includes(k)){
    const i=Number(k>3202);if(s(2)&(1<<i))return known[1+i];
  }
  if(k===3210&&s(11))return "Viola's two teeth and Mino's three eyes lie on separate edges. The printer lets them lift the leaves. “I set it that way. They looked like one long door.”";
  return "";
}
function editionLine(s,k){
  if([3216,3217].includes(k)&&(s(14)&(1<<(k-3216))))return "The folded address shows through the slot. Only one door is printed on this leaf.";
  if(k===3214&&s(17))return "The fourth day's correction is pinned below the broken bill. Mino leaves both exposed. Viola unties one truss for each of them.";
  if(k===3215&&s(13))return "Mara folds both new sheets at her belt. The partly open red door comes first. At the low shelf she can turn the blue door outward.";
  return "";
}
export function doorLine(w,k){
  const s=w.door_read;if(!s)return "";
  const fault=s(28);
  if(possible[fault]?.includes(k))return failures[fault];
  return benchLine(s,k)||placedLine(s,k)||editionLine(s,k)||doorWords(k)?.[1]||"";
}
