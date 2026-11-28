import { caster } from "./actor.js";
import { assayWork } from "./work.js";
import { cuff,gallery,pattern,tackle } from "./rig.js";

export function paintAssayer(ctx,room){
  const work=assayWork(room);
  if(!work)return;
  gallery(ctx);tackle(ctx,work.light);tackle(ctx,work.heavy);
  pattern(ctx,work.open);
  caster(ctx,work);
  cuff(ctx,work.cuff,work.witnessed);
}
