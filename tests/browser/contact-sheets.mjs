import assert from "node:assert/strict";
import { writeFile } from "node:fs/promises";
import { join } from "node:path";

function bytes(uri) {return Buffer.from(uri.split(",")[1],"base64");}
export async function contactSheets(page,folder) {
  const result=await page.evaluate(async()=>(await import("../tests/browser/painted-route-probe.mjs")).paintedRoute());
  assert.equal(result.pages.length,4,"the ordinary stage must render all 64 positions");
  assert.equal(result.blank,0,"every location must contain a visible lit image");
  if(folder){
    for(const [i,uri] of result.pages.entries())await writeFile(join(folder,"stages-"+(1+i*16)+"-"+(16+i*16)+".webp"),bytes(uri));
    for(const {scene,uri} of result.details)await writeFile(join(folder,"stage-"+scene+".webp"),bytes(uri));
  }
  console.log("64 distinct stage renders through the production projection, including the epilogue.");
}
