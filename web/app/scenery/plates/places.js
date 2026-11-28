import { wing } from "./wings.js";
import { houseURL } from "../../boot/paths.js";
import { imageStock } from "./image-stock.js";
import { paintRegistered } from "./registration.js";
import { depthLibrary, fingerprint, notePainting } from "./depth.js";
import { registerHearth,withColdHearth } from "../../circles/09-treachery/frost-kitchen/hearth.js";
export { primaryLamp as galleryLights } from "../../lighting/architecture.js";

const stages = new Map(Array.from({length:64}, (_,scene) => [wing(scene)[0],scene]));
export function platePath(scene) {
  return wing(scene)[0];
}

export function wetStage(scene) {
  return [0, 2, 4, 6].includes(Math.floor(scene / 7));
}

// The plate beyond the nearer edge of the pair, which the next crossing shows.
function aheadOf(left, index, count) {
  const next = left / 960 - index >= 0.5 ? index + 2 : index - 1;
  return next >= 0 && next < count ? next : null;
}

// pair() gives the two backcloths the view straddles and, when the renderer
// reads depth (measured), each one's own depth map: null until it has
// arrived, and whenever no map matches its painting. upcoming is the plate
// to compose ahead of the nearer crossing. A cold hearth is a copy of the
// same painting, so it keeps the painting's depth.
export function sceneryLibrary(first, count, opening = 0, { open = decodePlate, now = performance.now.bind(performance), depth = depthLibrary() } = {}) {
  const cache=imageStock(open,now,[[platePath(opening),first]]);
  return {
    pair(left, width, cold = false, measured = false) {
      const index = Math.max(0, Math.min(count - 1, Math.floor(left / 960)));
      const right = Math.min(count - 1, index + 1);
      const ahead = aheadOf(left, index, count);
      cache.retain([index-1,index,right,right+1].filter((i) => i >= 0 && i < count).map(platePath));
      const nearby=cache.get(platePath(index)) ?? cache.get(platePath(right)) ?? cache.first() ?? first;
      const shown=[index, right].map((i) => cache.get(platePath(i)) ?? nearby);
      const next=ahead === null ? undefined : cache.get(platePath(ahead));
      const depthOf=(plate) => measured ? depth(plate) : null;
      return {index, plates:shown.map((plate) => withColdHearth(plate,cold)), depths:shown.map(depthOf),
        upcoming:next ? [{plate:withColdHearth(next,cold), depth:depthOf(next)}] : [], width,
        daylight:[Number(index === 63), Number(right === 63)]};
    },
  };
}

async function openBytes(bytes) {
  const url = URL.createObjectURL(new Blob([bytes], {type:"image/webp"}));
  const image = new Image();
  image.src = url;
  try {
    await image.decode();
    return image;
  } finally { URL.revokeObjectURL(url); }
}

// The painting is fingerprinted while it decodes, so a depth map is used
// only with the very painting it was made from.
export async function decodePlate(key) {
  const response = await fetch(houseURL(`assets/${key}.webp`));
  if (!response.ok) throw new Error(`Cannot fetch the backcloth ${key} (${response.status}).`);
  const bytes = new Uint8Array(await response.arrayBuffer());
  const decoding = openBytes(bytes);
  const painting = {key, scene:stages.get(key), fingerprint:fingerprint(bytes)};
  const image = await decoding;
  const canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  paintRegistered(canvas.getContext("2d", {alpha:false}), image, painting.scene);
  if(painting.scene===56)registerHearth(canvas);
  return notePainting(canvas, painting);
}
