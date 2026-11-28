import { wing } from "./wings.js";
import { houseURL } from "../paths.js";
import { imageStock } from "./image-stock.js";
import { paintRegistered } from "./registration.js";
import { registerHearth,withColdHearth } from "../frost-kitchen/hearth.js";
export { primaryLamp as galleryLights } from "../lamplight/architecture.js";

const stages = new Map(Array.from({length:64}, (_,scene) => [wing(scene)[0],scene]));
export function platePath(scene) {
  return wing(scene)[0];
}

export function wetStage(scene) {
  return [0, 2, 4, 6].includes(Math.floor(scene / 7));
}

export function sceneryLibrary(first, count, opening = 0, open = decodePlate, now = performance.now.bind(performance)) {
  const cache=imageStock(open,now,[[platePath(opening),first]]);
  return {
    pair(left, width, cold = false) {
      const index = Math.max(0, Math.min(count - 1, Math.floor(left / 960)));
      const right = Math.min(count - 1, index + 1);
      const keys = [platePath(index), platePath(right)];
      cache.retain([index-1,index,right,right+1].filter((i) => i >= 0 && i < count).map(platePath));
      const nearby=cache.get(keys[0]) ?? cache.get(keys[1]) ?? cache.first() ?? first;
      return {index, plates:keys.map((key) => withColdHearth(cache.get(key) ?? nearby,cold)), width,
        daylight:[Number(index === 63), Number(right === 63)]};
    },
  };
}

export async function decodePlate(key) {
  const image=new Image();
  image.src = houseURL(`assets/${key}.webp`);
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  paintRegistered(canvas.getContext("2d", {alpha:false}), image, stages.get(key));
  if(stages.get(key)===56)registerHearth(canvas);
  return canvas;
}
