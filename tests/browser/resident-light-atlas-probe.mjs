import { costumeTile,warmCostume } from "../../web/app/lighting/relighting/atlas.js";
import { directionalTile } from "../../web/app/lighting/relighting/directional.js";

export async function firstWardrobe(){
  const {residentTile,warmResidents}=await import("../../web/app/lighting/relighting/residents.js?empty-projection");
  const prototype=HTMLImageElement.prototype,field=Object.getOwnPropertyDescriptor(prototype,"src"),requests=[];
  Object.defineProperty(prototype,"src",{...field,set(value){
    if(String(value).endsWith("/relighting/residents.png"))requests.push(String(value));
    field.set.call(this,value);
  }});
  let empty,requestsAtFirst;
  try{
    residentTile("bare wall","head");
    empty=requests.length;
    residentTile("ada","head");residentTile("neri","coat");
    requestsAtFirst=requests.length;
    await warmResidents();
  }finally{Object.defineProperty(prototype,"src",field);}
  await warmCostume();
  const head=residentTile("ada","head"),other=costumeTile("mara","head");
  const a=directionalTile(head,[18,20]),b=directionalTile(other,[18,20]);
  const cloth=residentTile("ada","coat"),band=residentTile("ada","coat",[.48,.69]);
  const full=directionalTile(cloth,[27,48]),part=directionalTile(band,[27,48*.21]);
  return {empty,requestsAtFirst,first:requests[0],independent:a.east!==b.east,
    gathered:full.east===part.east,bandV:band.source[1]/cloth.crop[3],endV:(band.source[1]+band.source[3])/cloth.crop[3]};
}
