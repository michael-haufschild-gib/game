import { bindGroup, drawFullscreen, fullscreenPipeline, textureLayout } from "../gpu/pipelines.js";
import { postModule } from "../stage/program.js";

// Tone mapping, grade, vignette, grain and dither into the presented format.
export async function outputPass(device, sampler, lookBuffer, format) {
  const layout = textureLayout(device, "Display transform", 2, true);
  const module = await postModule(device, "Display transform", ["post/output"], true);
  const pipeline = await fullscreenPipeline(device, { label: "Display transform", module, fragment: "outputFragment", layouts: [layout], format });
  let cached = { hdr: null, bloom: null, group: null };
  return {
    encode(commands, target, hdr, bloom) {
      if (cached.hdr !== hdr || cached.bloom !== bloom) {
        cached = { hdr, bloom, group: bindGroup(device, layout, [[0, { buffer: lookBuffer }], [1, sampler], [2, hdr], [3, bloom]], "Display transform") };
      }
      drawFullscreen(commands, { label: "Display transform", view: target, pipeline, groups: [cached.group] }).end();
    },
  };
}
