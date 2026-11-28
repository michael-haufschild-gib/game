import { bar,oval } from "../../../scenery/kit/contact-surfaces.js";
const lines=[
  ["Thunder sail’s west clew","Tilde’s bad shoulder is under the sail. Water is drawing a black line through the padding."],
  ["Sewn end of the rain clew","Mina follows the patchwork along the gutter with one finger. Her other hand holds the fire pan."],
  ["Short fire shovel","The handle has a pale oval where a thumb rests. A live coal sits in the western grate."],
  ["Tilde’s turned wrist","Tilde opens the hand below the padded shoulder. The other one stays up against the wet cloth."],
  ["Mina’s pierced pan","The holes in Mina’s pan are very small. She puts her hand over it when the hem drips."],
];
export const roofWords=k=>lines[k-3600];
function waterLine(w,k){
  if(w.roof_read(6)>.18)return "Water is running stitch to stitch. The last fold falls clear of the oven door.";
  if(w.roof_read(5)>.21)return "A run of water cuts across the oven door. Mina turns the iron over to empty it.";
  return roofWords(k)?.[1];
}
export function roofLine(w,k){
  if(k<3602)return waterLine(w,k);
  const phase=w.roof_read(0);
  if(k===3602&&phase>1)return "Tilde takes the smooth part of the handle. She walks back to the grate.";
  if(k===3603&&phase===5)return "There is a black pip in the wet shovel. Tilde holds out her wrist for another start.";
  if(k===3603&&phase===2)return "Tilde puts her wet hand back on the iron. There is still a little red in the grate.";
  if(k>=3603&&phase===7)return "Mina warms Tilde’s bare hand first. The seam of the old padding has left a red dent.";
  return roofWords(k)?.[1];
}
export function roofDistance(p,props,x,y){
  const q=[x-p.x,y-p.y];
  if(p.kind<3602)return Math.min(bar(q,[0,-7],[-1,6],4),bar(q,[-4,4],[4,4],4));
  if(p.kind===3602)return Math.min(bar(q,[0,0],[13,2],3),oval(q,19,1,7,4));
  if(p.kind===3604)return oval(q,0,0,10,3);
  return Infinity;
}
