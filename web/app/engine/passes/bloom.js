import { additive, bindGroup, drawFullscreen, fullscreenPipeline, textureLayout } from "../gpu/pipelines.js";
import { renderTarget } from "../gpu/targets.js";
import { postModule } from "../stage/program.js";

const format = "rgba16float";

// A half-resolution chain of up to six levels. Down: 13-tap filter. Up: a
// tent filter added into the level above. Level 0 ends up holding the glow.
export async function bloomChain(device, sampler) {
  const layout = textureLayout(device, "Bloom source", 1);
  const module = await postModule(device, "Bloom", ["post/bloom"]);
  const make = (fragment, blend) => fullscreenPipeline(device, { label: fragment, module, fragment, layouts: [layout], format, blend });
  const [first, down, up] = await Promise.all([make("bloomFirst"), make("bloomDown"), make("bloomUp", additive)]);
  const chain = renderTarget(device, "Bloom chain", { format, mips: 6 });
  let cached = { generation: -1, source: null };
  function groups(source) {
    if (cached.generation === chain.generation && cached.source === source) return cached;
    const read = (view) => bindGroup(device, layout, [[0, sampler], [1, view]], "Bloom level");
    cached = { generation: chain.generation, source, first: read(source), levels: chain.views.map(read) };
    return cached;
  }
  return {
    get view() { return chain.views[0]; },
    get levels() { return chain.views.length; },
    resize(width, height) { chain.resize(Math.max(1, width / 2), Math.max(1, height / 2)); },
    encode(commands, source) {
      const g = groups(source);
      const levels = chain.views.length;
      drawFullscreen(commands, { label: "Bloom down 0", view: chain.views[0], pipeline: first, groups: [g.first] }).end();
      for (let i = 1; i < levels; i++) {
        drawFullscreen(commands, { label: `Bloom down ${i}`, view: chain.views[i], pipeline: down, groups: [g.levels[i - 1]] }).end();
      }
      for (let i = levels - 1; i > 0; i--) {
        drawFullscreen(commands, { label: `Bloom up ${i}`, view: chain.views[i - 1], load: true, pipeline: up, groups: [g.levels[i]] }).end();
      }
    },
    close() { chain.close(); },
  };
}
