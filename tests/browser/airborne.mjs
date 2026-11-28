import assert from "node:assert/strict";
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
export async function airbornePortrait(page,folder){
  const proof=await page.evaluate(async image=>(await import("../tests/browser/airborne-probe.mjs")).stageWeather(image),Boolean(folder));
  assert.equal(proof.mode,"WebGPU");
  if(folder)await writeFile(join(folder,"airborne-matter.webp"),Buffer.from(proof.image.split(",")[1],"base64"));
  console.log("Weather touching the painted stage",proof.sites);
  for(const {name,gpu,canvas,particles} of proof.sites){
    assert.ok(particles<=100,name+" exceeded its bound");
    assert.ok(gpu.visible>=5 && gpu.pixels>=20,name+" requires visible contact or flight on WebGPU");
    assert.ok(canvas.visible>=5 && canvas.pixels>=20,name+" requires the same matter on the software stage");
  }
}
