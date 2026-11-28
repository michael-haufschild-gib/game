import assert from "node:assert/strict";
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import { densityLifecycle } from "./cutout-density-live.mjs";

function comparePixels({old,dense,fallback}){
  for(const subject of ["body","bell"]){
    const source=old[subject],near=dense[subject],flat=fallback[subject];
    assert.ok(near.border>150 && near.fill>500,"The measurement must include an opaque interior and moving silhouette");
    assert.ok(near.alpha<source.alpha*.8,subject+" edge must follow the display-resolution reference");
    assert.ok(near.colour<source.colour*.85,subject+" interior must retain more of the original painting");
    assert.ok(flat.alpha<source.alpha*.8 && flat.colour<source.colour*.85,"The fallback must preserve the silhouette and painted detail");
    assert.ok(near.center.every((c,i)=>Math.abs(c-flat.center[i])<.1),"Both projections must register the body within a tenth of a display pixel");
    assert.ok(near.bounds.every((c,i)=>Math.abs(c-flat.bounds[i])<=1),"The half-covered contour must land within one display pixel");
  }
}
function checkGeometry(art,air){
  assert.deepEqual(art.dims,[[960,540],[1560,878]]);
  assert.deepEqual([art.released,art.flatMask],[[1,1],[1,1]],"A fallback stage does not need a second full plane");
  const [a,b,moved]=art.wick;
  assert.ok(a.every((v,i)=>Math.abs(v-b[i])<.002),"Backing density cannot change a bulb’s centre, strength or radius");
  assert.ok(Math.abs(moved[0]-b[0]-98.5)<.01 && Math.abs(moved[1]-b[1])<.01);
  for(const [i,[x,y]] of art.glass.entries()){
    const [sourceX,sourceY]=art.wick[i];
    assert.ok(Math.hypot(sourceX-x,sourceY-y)<2,"The measured bright glass must surround the actual moving light");
  }
  const expected=[150-.8*(7+.2*Math.cos(.32)-14*Math.sin(.32)),
    395+.8*(-36+.2*Math.sin(.32)+14*Math.cos(.32)),132*(.65+.35*.8),.76*Math.sqrt(.8),1];
  for(const light of art.nested){
    assert.ok(expected.every((v,i)=>Math.abs(v-light[i])<.002),"A rotated wick in a reflected actor must stay inside its glass");
  }
  assert.ok(art.mask[0]>100 && art.mask[1]===0,"A moving coat must clear its previous occluder");
  assert.ok(art.damage[2]*art.damage[3]<art.dims[1][0]*art.dims[1][1]*.22);
  assert.deepEqual(air.resized,[true,false,true,false,true]);
  const [bare,low,high,clear,final]=air.velocities;
  assert.ok(low<bare*.2 && Math.abs(high-low)<.001,"Identical wood must stop the same wind on both GPU grids");
  assert.ok(Math.abs(clear-bare)<.001 && Math.abs(final-bare)<.001,"Moving the shadow away must reopen the air cell");
}
export async function cutoutDensityPortrait(page,folder){
  const art=await page.evaluate(async image=>(await import("../tests/browser/cutout-density-art-probe.mjs")).cutoutArt(image),Boolean(folder));
  const air=await page.evaluate(async()=>(await import("../tests/browser/cutout-density-gpu-probe.mjs")).densityAir());
  const lifecycle=await densityLifecycle(page);
  const {image,...metrics}=art;
  if(folder){
    await writeFile(join(folder,"cutout-density.png"),Buffer.from(image.split(",")[1],"base64"));
    await writeFile(join(folder,"cutout-density.json"),JSON.stringify({...metrics,air,lifecycle},null,2)+"\n");
  }
  console.log("Display-resolution cutouts, moving wick and smoke obstacle",{old:art.old,dense:art.dense,wick:art.wick,air});
  comparePixels(art);checkGeometry(art,air);
}
