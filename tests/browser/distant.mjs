import assert from "node:assert/strict";
import { writeFile } from "node:fs/promises";
import { join } from "node:path";

export async function distantPerformance(page,folder) {
  const rehearsal=new URL("/web/distant-rehearsal",page.url()).href;
  await page.route(rehearsal,route=>route.fulfill({contentType:"text/html",body:"<!doctype html><title>Upstage rehearsal</title>"}));
  await page.goto(rehearsal);
  const result=await page.evaluate(async()=>(await import("../tests/browser/distant-probe.mjs")).rehearseDistantCompany());
  console.log("Upstage actions viewed through the working machinery",result.results);
  for(const row of result.results) {
    assert.ok(row.visible>100,"visible illuminated company at site "+row.scene+", staged "+row.staged);
    assert.ok(row.changed>40,"a meaningful held posture must change after its cue at site "+row.scene+", staged "+row.staged);
  }
  if(folder)await writeFile(join(folder,"upstage-performances.webp"),Buffer.from(result.proof.split(",")[1],"base64"));
}
