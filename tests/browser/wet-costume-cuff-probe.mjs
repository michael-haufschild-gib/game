import { cutout } from "../../web/app/cast/company/mara-parts.js";
import { area,names } from "../../web/app/cast/costume/wet-costume/seams.js";

function wrist(art,moisture){
  const c=document.createElement("canvas");c.width=80;c.height=125;
  const ctx=c.getContext("2d",{willReadFrequently:true}),p=art.parts.hand;
  const at=[5+(p.pivot[0]-p.box[0])*.25,5+(p.pivot[1]-p.box[1])*.25];
  cutout(ctx,{...art,moisture},"hand",at,0,.25);
  return ctx.getImageData(0,0,80,125).data;
}
// The wrist and sleeve are a single cutout in both originals. Immerse that
// complete painted part as a control so the dye boundary is measurable.
export function dyeBoundary(art){
  const dry=wrist(art,null),wet=wrist(art,new Float32Array(area*names.length).fill(1));
  const result={fingers:0,cuff:0,silhouette:0};
  for(let i=0;i<dry.length;i+=4){
    result.silhouette=Math.max(result.silhouette,Math.abs(dry[i+3]-wet[i+3]));
    if(dry[i+3]<243 || Math.abs(dry[i]-wet[i])<3)continue;
    const y=Math.floor(i/320);
    if(y>80)result.fingers++;
    if(y>9 && y<47)result.cuff++;
  }
  return result;
}
