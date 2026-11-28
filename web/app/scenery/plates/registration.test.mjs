import assert from "node:assert/strict";
import test from "node:test";
import { galleryLights, wetStage } from "./places.js";
import { wing } from "./wings.js";
import { paintedFoot, paintedWater, paintRegistered, rawToWorldY, worldToRawY } from "./registration.js";
import { authoredSite } from "../../lighting/architecture.js";

const quarterPoints = [0,120,240,312,480,600,720,900,960];

// Read independently from the survey photograph at horizontal centre. The
// thin top of the wooden planks and the dark wet margin are separate datums.
const survey = [
  [0,425,475],[1,421,509],[2,421,473],[3,441,495],[4,428,478],[5,443,463],[6,452,471],
  [13,353],[14,416,501],[16,395,489],[18,429,473],[19,393,490],
  [29,410,479],[30,370,488],[31,413,512],[32,380,463],[34,408,479],
  [42,453,472],[44,386,471],[46,407,484],[48,396,471],[58,446],[61,468],[63,438],
];

test("the marked balcony, arch lip, wet brickwork and ice meet physical stage elevations", () => {
  for (const [scene,foot,edge] of survey) {
    assert.equal(rawToWorldY(scene,480,foot),423,wing(scene)[0]);
    if (edge) assert.equal(rawToWorldY(scene,480,edge),465,wing(scene)[0]);
    else assert.equal(paintedWater(scene,480),null,wing(scene)[0]);
  }
  assert.ok(rawToWorldY(18,480,385) < 423,"the water in the kitchen's rear cistern stays behind the lip");
  assert.ok(rawToWorldY(13,480,393) > 423,"the undercroft stays below the walkable balcony");
});

test("each complete original remains visible in order and props can be placed using the inverse", () => {
  for (let scene = 0; scene < 64; scene++) {
    for (const x of quarterPoints) {
      assert.equal(paintedWater(scene,x) !== null,wetStage(scene));
      assert.equal(rawToWorldY(scene,x,0),0);
      assert.equal(rawToWorldY(scene,x,540),540);
      let previous = -1;
      for (let raw = 0; raw <= 540; raw += 5) {
        const world = rawToWorldY(scene,x,raw);
        assert.ok(world > previous,"painted parts retain their vertical ordering");
        assert.ok(Math.abs(worldToRawY(scene,x,world) - raw) < 1e-8,"cues remain on their source pixels");
        previous = world;
      }
    }
  }
});

function rasterBands(scene, width, height) {
  const bands = [];
  const ctx = {drawImage:(_image,...rectangles) => bands.push(rectangles)};
  paintRegistered(ctx, {width,height}, scene);
  return bands;
}

function inspectBand(scene, band, size) {
  const [sx,sy,sw,sh,dx,dy,dw,dh] = band;
  const {width,height} = size;
  assert.equal(sx,dx,"vertical registration must leave every source column in place");
  assert.equal(sw,dw);
  assert.ok(Number.isInteger(dx) && Number.isInteger(dw),"adjacent strips share native pixel boundaries");
  assert.ok(sh > 0 && dh > 0 && sw > 0);
  for (const x of [sx,sx+sw]) {
    const y = rawToWorldY(scene,x*960/width,sy*540/height);
    assert.ok(Math.abs(y-dy*540/height) < .72,"registered strips must meet the analytical landmarks");
  }
}

test("full-resolution raster cells tile the entire picture without a clear row, seam or cropped wing", () => {
  const size = {width:1537,height:871};
  for (let scene = 0; scene < 64; scene++) {
    const bands = rasterBands(scene,size.width,size.height);
    let right = 0, bottom = size.height;
    for (const band of bands) {
      inspectBand(scene,band,size);
      const [,,,,x,y,width,height] = band;
      if (y === 0) { assert.equal(x,right); assert.equal(bottom,size.height); right += width; }
      else assert.equal(y,bottom);
      bottom = y + height;
    }
    assert.equal(bottom,size.height);
    assert.equal(right,size.width);
  }
});

// Registration only corrects heights: each lamp keeps the column it was
// authored in on the photograph and maps back to its authored height. That
// the authored point still shows the painted source is a pixel question, read
// from the photographs by the browser registration case.
test("light, arch wheels and flames remain on the scenery after each different vertical correction", () => {
  for (let scene = 0; scene < 64; scene++) {
    const [x,y] = authoredSite(scene);
    const [lampX,lampY] = galleryLights(scene);
    assert.equal(lampX,x,"a vertical correction moved the lamp sideways in "+wing(scene)[0]);
    assert.ok(Math.abs(worldToRawY(scene,lampX,lampY) - y) < 1e-8,wing(scene)[0]);
  }
  assert.ok(rawToWorldY(29,225,294) < rawToWorldY(29,774,345));
  assert.equal(paintedFoot(42,0) - paintedFoot(42,960),5,"the ash bank has a low right-hand shoulder");
});
