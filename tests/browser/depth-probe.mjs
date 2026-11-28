import { createStage } from "../../web/app/game/compose/scene.js";
import { houseProjection } from "../../web/app/game/compose/projection.js";
import { createJourney } from "../../web/app/game/journey/journey.js";
import { machineSave } from "../../web/app/game/journey/checkpoint.js";
import { decodePlate, platePath, sceneryLibrary } from "../../web/app/scenery/plates/places.js";
import { depthLibrary, fingerprint } from "../../web/app/scenery/plates/depth.js";
import { depthSources } from "../../web/app/scenery/plates/depth-sources.js";
import { roomAir } from "../../web/app/scenery/atmosphere/room-air.js";
import { wingU } from "../../web/app/scenery/plates/registration-pair.js";
import { withColdHearth } from "../../web/app/circles/09-treachery/frost-kitchen/hearth.js";

const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const requested = (tail) => performance.getEntriesByType("resource").some((entry) => entry.name.endsWith(tail));
const mapRequested = (key) => requested(`/assets/depth/${key}.webp`);

// Whether the painting served now is the one its depth map was made from.
async function paintedAsMapped(key) {
  const response = await fetch(new URL(`../../web/assets/${key}.webp`, import.meta.url));
  return depthSources[key] === fingerprint(new Uint8Array(await response.arrayBuffer()));
}

// The running game, a few seconds after opening, has asked for the depth map
// of the plate it opened on exactly when that plate's painting matches it.
export async function openingDepth() {
  const key = platePath(0), current = await paintedAsMapped(key);
  for (let tries = 0; tries < 100 && !mapRequested(key); tries++) await pause(50);
  return { key, current, fetched: mapRequested(key), renderer: document.querySelector("#projection").dataset.renderer };
}

// A room with air for the depth to thicken, still painted as its map was made.
async function hazedRoom() {
  for (let scene = 0; scene < 64; scene++) {
    if (roomAir(scene) && await paintedAsMapped(platePath(scene))) return scene;
  }
  throw new Error("No room with air has a current depth map; run make depth-status");
}

async function settledPair(stock, left, cold = false) {
  for (let tries = 0; tries < 100; tries++) {
    const view = stock.pair(left, 960, cold, true);
    if (view.depths[0]) return view;
    await pause(50);
  }
  return stock.pair(left, 960, cold, true);
}

function sheet(width, height, fill) {
  const canvas = document.createElement("canvas");
  canvas.width = width; canvas.height = height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (fill) { ctx.fillStyle = fill; ctx.fillRect(0, 0, width, height); }
  return canvas;
}

function rehearse(w, scene) {
  w.visit(scene);
  const journey = createJourney(w, { version: 1, started: true, scene, actorX: 378, machine: machineSave(w) }, () => {});
  const center = scene * 960 + 480;
  journey.trail.pan(center);
  const state = { ...journey.snapshot(960), time: 1.4, dt: 0, reducedMotion: true, renderer: "WebGPU" };
  return { state, view: { x: center - 480, y: 0, center, w: 960, h: 540, scale: 1 } };
}

async function photograph(projector, take, setting, read) {
  projector.draw(take.view, take.state, setting);
  const image = await createImageBitmap(projector.canvas);
  read.drawImage(image, 0, 0); image.close();
  return read.getImageData(0, 0, 960, 540).data;
}

// Per stage pixel away from the wings and laps: the distance the map gives
// it, and how far toward the fully hazed frame each frame has moved. Pixels
// the haze cannot change (cards, close pieces) are left out.
function hazeSamples(frames, map) {
  const depth = map.getContext("2d").getImageData(0, 0, map.width, map.height).data;
  const { near, far } = frames, samples = [];
  for (let y = 1; y < 540; y += 2) {
    for (let x = 96; x < 864; x += 2) {
      const i = 4 * (y * 960 + x), span = [0, 1, 2].map((c) => far[i + c] - near[i + c]);
      const reach = span[0] ** 2 + span[1] ** 2 + span[2] ** 2;
      if (reach < 144) continue;
      const j = 4 * (Math.floor(y / 540 * map.height) * map.width + Math.floor(wingU(x) * map.width));
      const share = (frame) => span.reduce((sum, s, c) => sum + s * (frame[i + c] - near[i + c]), 0) / reach;
      samples.push([1 - depth[j] / 255, share(frames.mapped), share(frames.fallback)]);
    }
  }
  return samples;
}

function correlation(pairs) {
  const n = pairs.length, mean = (k) => pairs.reduce((s, p) => s + p[k], 0) / n;
  const [ma, mb] = [mean(0), mean(1)];
  let ab = 0, aa = 0, bb = 0;
  for (const [a, b] of pairs) { ab += (a - ma) * (b - mb); aa += (a - ma) ** 2; bb += (b - mb) ** 2; }
  return ab / Math.sqrt(aa * bb);
}

function hazeByDistance(samples) {
  const sorted = [...samples].sort((a, b) => a[0] - b[0]), quarter = Math.floor(sorted.length / 4);
  const mean = (rows, k) => rows.reduce((s, row) => s + row[k], 0) / rows.length;
  const nearest = sorted.slice(0, quarter), farthest = sorted.slice(-quarter);
  return {
    samples: samples.length,
    mapped: { near: mean(nearest, 1), far: mean(farthest, 1), follows: correlation(samples.map(([d, m]) => [d, m])) },
    fallback: { near: mean(nearest, 2), far: mean(farthest, 2), follows: correlation(samples.map(([d, , f]) => [d, f])) },
  };
}

// Summed RGB difference over the stage between the wings, where only this
// room's backcloth shows.
function difference(a, b) {
  let changed = 0, largest = 0, total = 0, pixels = 0;
  for (let y = 0; y < 540; y++) {
    for (let i = 4 * (y * 960 + 96); i < 4 * (y * 960 + 864); i += 4, pixels++) {
      const d = Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]);
      if (d > 6) changed++;
      largest = Math.max(largest, d); total += d;
    }
  }
  return { changed, largest, mean: total / pixels };
}

// Mean luminance step between neighbouring pixels between the wings: haze
// veils the painting's detail, so a hazier frame has less of it.
function detail(frame) {
  const light = (i) => 0.2126 * frame[i] + 0.7152 * frame[i + 1] + 0.0722 * frame[i + 2];
  let total = 0, steps = 0;
  for (let y = 0; y < 539; y++) {
    for (let x = 96; x < 864; x++, steps++) {
      const i = 4 * (y * 960 + x);
      total += Math.abs(light(i + 4) - light(i)) + Math.abs(light(i + 3840) - light(i));
    }
  }
  return total / steps;
}

// The cold hearth is a copy of the same painting and keeps its depth.
async function coldHearthDepth() {
  const warm = await decodePlate(platePath(56)), current = await paintedAsMapped(platePath(56));
  const stock = sceneryLibrary(warm, 64, 56);
  const lit = current ? await settledPair(stock, 56 * 960) : stock.pair(56 * 960, 960, false, true);
  const cold = stock.pair(56 * 960, 960, true, true);
  return { current, mapped: Boolean(lit.depths[0]), sameDepth: cold.depths[0] === lit.depths[0],
    coldPlate: cold.plates[0] === withColdHearth(warm, true) && cold.plates[0] !== warm };
}

function proof(frames, map) {
  const board = sheet(960, 1080, "#201c19"), ctx = board.getContext("2d");
  const put = (data, x, y) => ctx.putImageData(new ImageData(new Uint8ClampedArray(data), 960, 540), x, y);
  put(frames.mapped, 0, 0); put(frames.fallback, 0, 540);
  ctx.globalAlpha = 0.85; ctx.drawImage(map, 0, 0, 240, 135); ctx.globalAlpha = 1;
  return board.toDataURL("image/webp", 0.9);
}

async function stageFor(scene) {
  const response = await fetch(new URL("../../web/game.wasm", import.meta.url));
  const w = (await WebAssembly.instantiate(await response.arrayBuffer())).instance.exports;
  const stage = await createStage(w), photo = await decodePlate(platePath(scene));
  const projector = await houseProjection(document.createElement("div"), photo, stage);
  projector.canvas.width = 960; projector.canvas.height = 540;
  for (let tries = 0; tries < 60 && !requested("/board-fibre.webp"); tries++) await pause(50);
  await pause(400);
  return { w, stage, photo, projector };
}

// Every plate repainted since its map was made comes first, so any request
// for a map in that time would be its own.
async function mappedAndMismatched(scene, photo) {
  const key = platePath(scene), stale = fingerprint(new TextEncoder().encode("repainted"));
  const sources = Object.fromEntries(Object.keys(depthSources).map((name) => [name, stale]));
  const repainted = sceneryLibrary(photo, 64, scene, { depth: depthLibrary({ sources }) });
  for (let tries = 0; tries < 30; tries++) { repainted.pair(scene * 960, 960, false, true); await pause(50); }
  const ignored = { fetched: requested("/assets/depth/") || mapRequested(key) };
  const mapped = await settledPair(sceneryLibrary(photo, 64, scene), scene * 960);
  return { key, mapped, ignored: { ...ignored, setting: repainted.pair(scene * 960, 960, false, true) } };
}

// The same stage in five takes: every backcloth at the lip, every one at the
// farthest distance, with its own map, with no map, and as the repainted
// library supplies it.
async function takes(projector, take, { mapped, ignored }, read) {
  const map = mapped.depths[0];
  const even = (fill) => ({ ...mapped, depths: mapped.depths.map(() => map && sheet(map.width, map.height, fill)) });
  const settings = { near: even("#fff"), far: even("#000"), mapped,
    fallback: { ...mapped, depths: [null, null], upcoming: [] }, ignored: ignored.setting };
  await photograph(projector, take, mapped, read);
  const frames = {};
  for (const [name, setting] of Object.entries(settings)) frames[name] = await photograph(projector, take, setting, read);
  return frames;
}

async function storedSize(key) {
  const response = await fetch(new URL(`../../web/assets/depth/${key}.webp`, import.meta.url));
  const image = await createImageBitmap(await response.blob());
  const size = [image.width, image.height];
  image.close();
  return size;
}

function measure(frames, map, ignored) {
  return {
    ignored: { fetched: ignored.fetched, depths: ignored.setting.depths, againstFallback: difference(frames.ignored, frames.fallback) },
    mappedAgainstFallback: difference(frames.mapped, frames.fallback),
    detail: Object.fromEntries(["near", "far", "mapped", "fallback"].map((name) => [name, detail(frames[name])])),
    haze: map ? hazeByDistance(hazeSamples(frames, map)) : null,
  };
}

export async function hazeAlongDepth() {
  const scene = await hazedRoom(), { w, stage, photo, projector } = await stageFor(scene);
  const read = sheet(960, 540).getContext("2d", { willReadFrequently: true });
  try {
    const take = rehearse(w, scene), libraries = await mappedAndMismatched(scene, photo);
    const map = libraries.mapped.depths[0];
    stage.paint(take.state, take.view);
    const frames = await takes(projector, take, libraries, read);
    return { scene, key: libraries.key, renderer: projector.mode, painting: [photo.width, photo.height],
      map: map && [map.width, map.height], stored: await storedSize(libraries.key), ...measure(frames, map, libraries.ignored),
      cold: await coldHearthDepth(), proof: map ? proof(frames, map) : null };
  } finally { projector.dispose(); }
}
