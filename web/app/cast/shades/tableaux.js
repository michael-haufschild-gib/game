import { rawToWorldY } from "../../scenery/plates/registration.js";
import { castSheet } from "./paper.js";
import { chorister } from "./choristers.js";
import { waitByChair } from "./waiting.js";
import { limboGallery } from "./limbo.js";
import { behindGalleryRail } from "./gallery-rail.js";

function visible(p,left) {
  const margin=p.role==="coat"?64:p.height*.54;
  return p.x+margin>left && p.x-margin<left+960;
}
export function gallery(room,base){
  const cast=limboGallery[room.scene];
  if(!cast)return [];
  return cast.filter(person=>visible(person,base-room.origin));
}

function behindLip(ctx,s) {
  if(!s.lip)return;
  const half=s.role==="coat"?64:s.height*.70;
  ctx.beginPath();ctx.moveTo(-half,-s.height-11);ctx.lineTo(half,-s.height-11);
  ctx.lineTo(half,-s.lip+half*s.slope);ctx.lineTo(-half,-s.lip-half*s.slope);
  ctx.closePath();ctx.clip();
}

export function shadeBounds(room,people,base) {
  let left=960,right=0,top=540,bottom=0;
  for(const s of people){
    const x=room.origin-base+s.x,y=rawToWorldY(room.scene,s.x,s.y);
    const half=s.role==="coat"?64:s.height*.70;
    left=Math.min(left,x-half-3);right=Math.max(right,x+half+3);
    top=Math.min(top,y-s.height-12);bottom=Math.max(bottom,y+4);
  }
  return [left,top,right-left,bottom-top];
}

export function drawShades(ctx,room,people){
  for(const s of people){
    const y=rawToWorldY(room.scene,s.x,s.y);
    ctx.save();
    const hasRail=behindGalleryRail(ctx,room.scene,s);
    ctx.translate(s.x,y);
    if(!hasRail)behindLip(ctx,s);
    ctx.scale(s.facing,1);
    if(s.role==="coat"){
      ctx.scale(s.height/81.4,s.height/81.4);
      waitByChair(ctx,castSheet("waiting-coat"),room);
    } else chorister(ctx,castSheet("gallery"),s,room);
    ctx.restore();
  }
}
