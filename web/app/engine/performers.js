import { changedBounds, performerBounds } from "./cutout-surface.js";
import { finishWicks, performerWicks } from "./wicks.js";
import { beginCostume,lightCostume,packPerformer } from "../lighting/relighting/surface.js";

const stages = new WeakMap();
const masks = new WeakMap();

function sheet() {
  const canvas = document.createElement("canvas");
  canvas.width = 1;
  canvas.height = 1;
  return canvas.getContext("2d");
}

function resize(surface, width, height) {
  if (surface.width === width && surface.height === height) return false;
  if (surface.width !== width) surface.width = width;
  if (surface.height !== height) surface.height = height;
  return true;
}

function begin(house, active, plane) {
  house.active = active;
  house.previous = house.written;
  house.written = null;
  const ink = house.ink;
  const resized = resize(ink.canvas, active ? plane.width : 1, active ? plane.height : 1);
  if (resized) {
    resize(house.scratch.canvas, 1, 1);
    house.previous = null;
  } else if (house.previous) ink.clearRect(...house.previous);
}

export function performerPlane(ctx) {
  const house = { scratch: sheet(), ink: sheet(), active: false, previous: null, written: null };
  stages.set(ctx, house);
  masks.set(house.ink.canvas, house);
  return { image: house.ink.canvas, begin(active,lights){
    house.lights=lights;
    begin(house,active,ctx.canvas);
  }};
}

export function residentLamps(ctx){
  const house=stages.get(ctx);
  if(house?.active)return null;
  return typeof house?.lights==="function"?house.lights():house?.lights;
}

// An empty mask remains on the GPU. On a moving frame the upload includes
// the old figure as well as the new one so its former shadow disappears.
export function performerDamage(image) {
  const house = masks.get(image);
  return house ? changedBounds(house.previous, house.written) : undefined;
}

function paintOnce(ctx,house,matrix,area,draw,lights) {
  const [x, y, width, height] = area;
  const scratch = house.scratch;
  const surface = scratch.canvas;
  // Small allocation steps accommodate changing poses without creating a
  // stage-sized scratch surface or reallocating each time a boot turns.
  const extent = n => Math.ceil(n / 32) * 32;
  resize(surface, Math.max(surface.width, extent(width)), Math.max(surface.height, extent(height)));
  scratch.clearRect(0, 0, width, height);
  const material=lights===undefined?null:beginCostume(scratch,width,height);
  scratch.save();
  scratch.setTransform(matrix.a, matrix.b, matrix.c, matrix.d, matrix.e - x, matrix.f - y);
  performerWicks(ctx, scratch, x, y);
  try { draw(scratch); }
  finally { finishWicks(scratch); scratch.restore(); }
  if(!house.active) {
    const scale=[ctx.canvas.width/960,ctx.canvas.height/540];
    lightCostume(scratch,material,area,scale,lights);
  }
  ctx.save();
  ctx.resetTransform();
  ctx.drawImage(surface, 0, 0, width, height, ...area);
  ctx.restore();
  if(!house.active)return;
  packPerformer(scratch,width,height,material);
  house.ink.globalAlpha = ctx.globalAlpha;
  house.ink.drawImage(surface, 0, 0, width, height, ...area);
  house.written=changedBounds(house.written,area);
}

export function performer(ctx,x,y,size,draw,lights) {
  const house = stages.get(ctx);
  if (!house || (!house.active && !lights?.length)) {draw(ctx);return;}
  const matrix = ctx.getTransform();
  const area = performerBounds(matrix, x, y, size, ctx.canvas);
  if (!area) return;
  paintOnce(ctx,house,matrix,area,draw,lights);
}
