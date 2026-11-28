import { engraving } from "../../../scenery/kit/material.js";
import { headworks, scrollRace, tongue } from "./conduits.js";
import { fullery, lock, nursery, passage } from "./workshops.js";
import { quay } from "./window.js";

const textures=new WeakMap();
export function paintReturns(ctx,room) {
  if (!room.started || !room.ashwood) return;
  const s=room.ashwood;
  const t=room.reducedMotion ? 0 : room.time;
  if (!textures.has(ctx)) textures.set(ctx,engraving(ctx));
  const grain=textures.get(ctx);
  ctx.save();
  if (room.scene<47) scrollRace(ctx,room,t);
  switch (room.scene) {
    case 42: headworks(ctx,s,t,grain);break;
    case 43: tongue(ctx,s,t,grain);break;
    case 44: nursery(ctx,room,t,grain);break;
    case 45: fullery(ctx,room,t,grain);break;
    case 46: lock(ctx,room,grain);break;
    case 49: quay(ctx,room,t,grain);break;
  }
  passage(ctx,room,grain);
  ctx.restore();
}
