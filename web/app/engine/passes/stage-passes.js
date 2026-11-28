import { fullscreenPipeline } from "../gpu/pipelines.js";
import { stageModule } from "../stage/program.js";

const hdr = "rgba16float";

// Every pipeline that reads the painted stage. Each pass compiles its own
// module so that pass inputs never share a binding slot.
export async function stagePipelines(device, layouts, world, effects) {
  const base = [layouts.frame, layouts.surfaces];
  const build = async (pass, fragment, inputs, format = hdr) => {
    const module = await stageModule(device, world, effects, pass);
    return fullscreenPipeline(device, { label: pass.at(-1), module, fragment, layouts: [...base, inputs], format });
  };
  const [occluder, stage, water, atmosphere, aerial] = await Promise.all([
    build(["passes/occluder"], "occluderFragment", layouts.none, "rgba8unorm"),
    build(["stage/stage-pass"], "stageFragment", layouts.stage),
    build(["passes/water"], "waterFragment", layouts.water),
    build(["passes/atmosphere"], "atmosphereFragment", layouts.atmosphere, [hdr, hdr]),
    build(["passes/aerial"], "aerialFragment", layouts.aerial),
  ]);
  return { occluder, stage, water, atmosphere, aerial };
}
