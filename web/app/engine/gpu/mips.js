import { postModule } from "../stage/program.js";
import { bindGroup, drawFullscreen, fullscreenPipeline, textureLayout } from "./pipelines.js";

// Box-filtered mip chains. Pipelines for the requested formats are built up
// front so the frame encodes synchronously.
export async function mipMaker(device, sampler, formats) {
  const layout = textureLayout(device, "Mip source", 1);
  const module = await postModule(device, "Mip reduction", ["post/reduce"]);
  const pipelines = new Map(await Promise.all(formats.map(async (format) => [format, await fullscreenPipeline(device, {
    label: `Reduce ${format}`, module, fragment: "reduceFragment", layouts: [layout], format,
  })])));
  return {
    // Bind groups reading each level but the last; keep them while the views live.
    groups(views) {
      return views.slice(0, -1).map((view) => bindGroup(device, layout, [[0, sampler], [1, view]], "Mip level"));
    },
    encode(commands, views, format, groups) {
      const reduce = pipelines.get(format);
      if (!reduce) throw new Error(`No mip pipeline for ${format}`);
      for (let level = 1; level < views.length; level++) {
        drawFullscreen(commands, { label: "Mip", view: views[level], pipeline: reduce, groups: [groups[level - 1]] }).end();
      }
    },
  };
}
