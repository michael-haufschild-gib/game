import { assay,count } from "./shades-probe.mjs";
import { sheet } from "./stage-probe.mjs";
import { drawPuppet } from "../../web/app/cast/company/puppet.js";
import { dressResidents } from "../../web/app/cast/company/resident-paper.js";

export function road(shots){
  return assay(21,shots,(still,turning,read,empty,old)=>({
    motion:count(still,turning,[298,65,304,148],6),porters:count(read,empty,[298,65,304,148]),
    road:count(read,old,[265,93,313,75]),lamp:count(read,empty,[681,275,85,105])}));
}
export async function bearer(people){
  if(!await dressResidents())throw new Error("A resident's portrait, worn sleeve or costume could not be decoded");
  const [under,clear]=people.map(p=>{
    const ctx=sheet().getContext("2d");drawPuppet(ctx,p.role,p.body);
    return ctx.getImageData(0,0,960,540).data;
  });
  const body=people[0].body;
  const ground=Math.ceil(body.y+Math.max(...body.soles.map(foot=>foot[1]))*body.size+3);
  let belowBoots=0;
  for(let y=ground;y<ground+28;y++)for(let x=685;x<748;x++)if(under[4*(y*960+x)+3]>15)belowBoots++;
  return {neck:count(under,clear,[689,333,50,59],4),knees:count(under,clear,[690,395,55,32],4),
    farFloor:count(under,clear,[610,383,54,42],2),belowBoots};
}
