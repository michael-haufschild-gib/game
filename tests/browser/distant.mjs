import assert from "node:assert/strict";
import { writeFile } from "node:fs/promises";
import { join } from "node:path";

export async function distantPerformance(page,folder) {
  const rehearsal=new URL("/web/distant-rehearsal",page.url()).href;
  await page.route(rehearsal,route=>route.fulfill({contentType:"text/html",body:"<!doctype html><title>Upstage rehearsal</title>"}));
  await page.goto(rehearsal);
  const result=await page.evaluate(async()=>(await import("../tests/browser/distant-probe.mjs")).rehearseDistantCompany());
  console.log("Upstage actions viewed through the working machinery",result.results);
  assert.equal(result.results.length,6,"each scored witness group must appear in the working theatre");
  for(const row of result.results) {
    assert.ok(row.visible>100,"visible illuminated company at site "+row.scene);
    assert.ok(row.changed>40,"a meaningful held posture must change after its cue at site "+row.scene);
  }
  if(folder)await writeFile(join(folder,"upstage-performances.webp"),Buffer.from(result.proof.split(",")[1],"base64"));
}
