import { houseURL } from "../../boot/paths.js";
import { paintRegistered } from "./registration.js";
import { depthSources } from "./depth-sources.js";

// Depth maps are derived from the paintings by tools/depth-maps.mjs. Each is
// recorded with the fingerprint of the painting it was made from, so a
// repainted backcloth simply goes without one (the renderer then takes the
// depth implied by the registered floor line) until the map is regenerated.

// FNV-1a over the painting's bytes: cheap, and identical in Node and browsers.
export function fingerprint(bytes) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < bytes.length; i++) hash = Math.imul(hash ^ bytes[i], 0x01000193);
  return (hash >>> 0).toString(16).padStart(8, "0");
}

// The depth map that still matches this painting, or null.
export function currentDepth(key, paintingFingerprint, sources = depthSources) {
  return sources[key] === paintingFingerprint ? `assets/depth/${key}.webp` : null;
}

// What each decoded backcloth shows: {key, scene, fingerprint}, the last
// being taken from the bytes that were actually fetched for it.
const paintings = new WeakMap();
export function notePainting(plate, painting) {
  paintings.set(plate, painting);
  return plate;
}

// A depth map at the resolution it is stored (half the painting's), registered
// exactly as its painting was. Areas the registration leaves empty stay
// transparent and fall back to the registered depth.
export async function decodeDepth(path, scene) {
  const image = new Image();
  image.src = houseURL(path);
  await image.decode();
  const sheet = document.createElement("canvas");
  sheet.width = image.naturalWidth;
  sheet.height = image.naturalHeight;
  paintRegistered(sheet.getContext("2d"), image, scene);
  return sheet;
}

// The depth map of each backcloth the renderer is shown. A plate's map starts
// loading the first time it is asked for and the plate goes without one until
// it arrives, for good when no map matches its painting or the map cannot be
// decoded: the renderer then uses the registered floor line.
export function depthLibrary({ open = decodeDepth, sources = depthSources } = {}) {
  const maps = new WeakMap();
  async function load(plate, painting) {
    const path = painting ? currentDepth(painting.key, painting.fingerprint, sources) : null;
    if (!path) return;
    try { maps.set(plate, await open(path, painting.scene)); }
    catch (error) { console.info(`The depth map of ${painting.key} is unavailable (${error?.message ?? error}); its floor line stands in.`); }
  }
  return (plate) => {
    if (!maps.has(plate)) {
      maps.set(plate, null);
      load(plate, paintings.get(plate));
    }
    return maps.get(plate);
  };
}
