import { engraving } from "../../../scenery/kit/material.js";
import { leaves, shading } from "./leaves.js";
import { shaving } from "./glass.js";
import { tackle } from "./tackle.js";

const textures=new WeakMap();
export function paintBreakwater(ctx,room) {
  if(!room.started || !room.breakwater)return;
  if(!textures.has(ctx))textures.set(ctx,engraving(ctx));
  const texture=textures.get(ctx);
  ctx.save();
  if(room.scene===59){
    leaves(ctx,room.breakwater,texture);
    shading(ctx,room.breakwater);
    tackle(ctx,room,texture);
  }else shaving(ctx,room,texture);
  ctx.restore();
}
