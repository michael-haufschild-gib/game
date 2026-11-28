import { stroke } from "../../../cast/company/drawing.js";
import { sheet } from "./material.js";

export function pocketProof(ctx,[x,y]) {
  ctx.save();
  ctx.translate(x-4,y-6);ctx.rotate(-.19);
  sheet(ctx,-4.5,-7.2,7.8,9,"#d6bf99");
  stroke(ctx,[[-2.2,-5.6],[-2.2,-3.3],[.2,-3.3]],"#914b35",.7);
  ctx.restore();
}
