import assert from "node:assert/strict";
import { writeFile } from "node:fs/promises";
import { join } from "node:path";

// The backcloth depth maps reach the WebGPU stage, its haze follows them, and
// a map made from an earlier painting is ignored.
export async function backclothDepth(page, folder) {
  const opening = await page.evaluate(async () => (await import("../tests/browser/depth-probe.mjs")).openingDepth());
  console.log("Depth map requested by the running game", opening);
  assert.equal(opening.renderer, "WebGPU");
  assert.equal(opening.fetched, opening.current, "the game must ask for its opening plate's map exactly when the painting matches it");
  const rehearsal = new URL("/web/depth-rehearsal", page.url()).href;
  await page.route(rehearsal, (route) => route.fulfill({ contentType: "text/html", body: "<!doctype html><title>Backcloth depth</title>" }));
  await page.goto(rehearsal);
  const { proof, ...result } = await page.evaluate(async () => (await import("../tests/browser/depth-probe.mjs")).hazeAlongDepth());
  console.log("Backcloth depth through the WebGPU stage", JSON.stringify(result, null, 1));
  assert.equal(result.renderer, "WebGPU");
  assert.ok(result.map, `the current map of ${result.key} must reach the renderer`);
  assert.deepEqual(result.map, result.stored, "a map is decoded at the resolution it is stored");
  assert.ok(result.map[0] < result.painting[0], "a map is never enlarged to the painting's size");
  assert.ok(result.detail.near > result.detail.far, "a backcloth said to be far must be veiled by more haze than one said to be near");
  const { samples, mapped, fallback } = result.haze;
  assert.ok(samples > 2000, "the room's air must be thick enough for its haze to be measured");
  assert.ok(mapped.follows > 0.9, "the haze must follow the map's distance");
  assert.ok(mapped.follows > fallback.follows + 0.05, "the map, not the floor line, must set the haze");
  assert.ok(mapped.far > mapped.near + 0.2, "far scenery must be hazier than near scenery");
  assert.ok(result.mappedAgainstFallback.changed > 1000, "the map must change what the stage shows");
  assert.equal(result.ignored.fetched, false, "a map made from another painting is never fetched");
  assert.deepEqual(result.ignored.depths, [null, null]);
  assert.ok(result.ignored.againstFallback.largest <= 3, "a mismatched map must leave the floor-line haze");
  assert.ok(result.cold.coldPlate, "the extinguished hearth shows its cold copy");
  assert.equal(result.cold.mapped, result.cold.current, "the hearth's plate has its map exactly when its painting matches it");
  assert.ok(result.cold.sameDepth, "the cold copy keeps the painting's depth");
  if (folder) await writeFile(join(folder, "backcloth-depth.webp"), Buffer.from(proof.split(",")[1], "base64"));
}
