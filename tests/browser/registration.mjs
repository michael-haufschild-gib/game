import assert from "node:assert/strict";
import { writeFile } from "node:fs/promises";
import { join } from "node:path";

export async function verifyRegistration(page,folder) {
  const rehearsal=new URL("/web/registration-rehearsal", page.url()).href;
  await page.route(rehearsal,route=>route.fulfill({contentType:"text/html",body:"<!doctype html><title>Scenic registration</title>"}));
  await page.goto(rehearsal);
  const probe=await page.evaluate(async()=>(await import("../tests/browser/registration-probe.mjs")).examineRegistration());
  const means=probe.joins.map(pair=>pair.mean);
  const worst=Math.max(...means), pair=means.indexOf(worst);
  const lamp=Math.max(...probe.lamps), room=probe.lamps.indexOf(lamp);
  console.log("Registered photographic seams and lamps",{pairs:means.length,worst,pair,lamp,room});
  assert.deepEqual(probe.edges,[465,461],"still water and a four-unit wave must leave all rock above the surface visible");
  assert.equal(probe.lamps.length,64,"every original gallery light was read from the photograph");
  assert.equal(means.length,63,"every neighboring pair must be drawn through both renderers");
  assert.ok(worst<5,"the two renderers must agree across each 128 × 108 deck/water crossing");
  assert.ok(lamp<12,"a practical must still depict the same original source at its new stage position");
  if(folder)await writeFile(join(folder,"scenic-registration.webp"),Buffer.from(probe.proof.split(",")[1],"base64"));
}
