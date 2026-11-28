import { strip } from "../../web/app/circles/02-lust/apparatus/drum-paper.js";
import { lookingGlass } from "../../web/app/circles/02-lust/apparatus/drum-glass.js";
import { guideNames } from "../../web/app/circles/02-lust/apparatus/drum-guides.js";

function image(r){
  const sheet=document.createElement("canvas");sheet.width=800;sheet.height=368;
  const c=sheet.getContext("2d",{willReadFrequently:true});
  strip(c,r,null);guideNames(c,false);lookingGlass(c,r,null,strip);
  return c;
}
function cleared(r,key){
  const tape=r.promptwalk;
  return image({...r,promptwalk:{...tape,[key]:Array(tape[key].length).fill(0)}});
}
function moved(a,b,[x,y,w,h]){
  const before=a.getImageData(x,y,w,h).data,after=b.getImageData(x,y,w,h).data;
  let changed=0;
  for(let i=0;i<before.length;i+=4){
    const delta=Math.abs(before[i]-after[i])+Math.abs(before[i+1]-after[i+1])+Math.abs(before[i+2]-after[i+2]);
    if(delta>32)changed++;
  }
  return changed;
}
function red(ctx,y){
  const data=ctx.getImageData(705,y-4,21,9).data;
  let count=0;
  for(let i=0;i<data.length;i+=4)if(data[i]-data[i+1]>53 && data[i+1]<131)count++;
  return count;
}
// Independent boxes on the hanging instrument. A view which accidentally
// rights the rows or reverses the feed in the glass changes the wrong box.
export function readGlass(r){
  const full=image(r),house=cleared(r,"upper"),desk=cleared(r,"lower");
  return {
    house:[moved(full,house,[588,301,26,20]),moved(full,house,[588,186,26,25]),moved(full,house,[588,165,26,18])],
    desk:[moved(full,desk,[650,325,38,20]),moved(full,desk,[650,162,38,23]),moved(full,desk,[650,189,38,16])],
    returnRed:[red(full,315),red(full,188)],deskRed:[red(full,338),red(full,168)],
  };
}
