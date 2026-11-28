import { samplers } from "./gpu/device.js";
import { mipMaker } from "./gpu/mips.js";
import { bindGroup, drawFullscreen, stageLayouts } from "./gpu/pipelines.js";
import { renderTarget } from "./gpu/targets.js";
import { bloomChain } from "./passes/bloom.js";
import { outputPass } from "./passes/output.js";
import { stageAir } from "./passes/smoke.js";
import { stagePipelines } from "./passes/stage-passes.js";
import { lookBlock, packLook } from "./stage/look.js";
import { plateComposer } from "./stage/plates.js";
import { stageSurfaces } from "./stage/surfaces.js";
import { packWorld, worldBlock } from "./stage/world.js";

const uniform = (device, label, bytes) =>
  device.createBuffer({ label, size: bytes, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });

function frameTargets(device) {
  return {
    occluder: renderTarget(device, "Card coverage", { format: "rgba8unorm", mips: 3 }),
    lit: renderTarget(device, "Lit stage"), scene: renderTarget(device, "Stage with water"),
    air: renderTarget(device, "Lit air"), veil: renderTarget(device, "Local airborne media"),
    hdr: renderTarget(device, "Scene radiance"),
  };
}

// Group-2 bind groups depend on target views; rebuild them when any changes.
function passGroups(device, layouts, targets) {
  let key = "";
  let groups = null;
  return (sceneView) => {
    const next = Object.values(targets).map((t) => t.generation).join(",") + (sceneView === targets.lit.view ? "l" : "s");
    if (next === key) return groups;
    key = next;
    groups = {
      stage: bindGroup(device, layouts.stage, [[0, targets.occluder.view]], "Stage inputs"),
      water: bindGroup(device, layouts.water, [[2, targets.lit.view]], "Water inputs"),
      atmosphere: bindGroup(device, layouts.atmosphere, [[4, targets.occluder.view]], "Air inputs"),
      aerial: bindGroup(device, layouts.aerial, [[7, sceneView], [8, targets.air.view], [9, targets.veil.view]], "Aerial inputs"),
      none: bindGroup(device, layouts.none, [], "No inputs"),
    };
    return groups;
  };
}

function hasWater(frame, world, data) {
  if (frame.wet[0] || frame.wet[1]) return true;
  const relief = world.offset("relief");
  for (let col = 0; col < 128; col++) if (data[relief + col * 4 + 3] === 4) return true;
  return false;
}

async function assemble(device, { stage, effects, format }) {
  const layouts = stageLayouts(device);
  const sampling = samplers(device);
  const world = worldBlock(effects);
  const buffers = { world: uniform(device, "Theatre camera and incident light", world.bytes), look: uniform(device, "Look of the house", lookBlock.bytes) };
  const mips = await mipMaker(device, sampling.ink, ["rgba8unorm"]);
  const [pipelines, bloom, output, composer] = await Promise.all([
    stagePipelines(device, layouts, world, effects), bloomChain(device, sampling.ink),
    outputPass(device, sampling.ink, buffers.look, format), plateComposer(device, sampling.ink, mips),
  ]);
  const smoke = await stageAir(device);
  const surfaces = stageSurfaces(device, layouts.surfaces, { stage, composer, smoke });
  const frameGroup = bindGroup(device, layouts.frame, [[0, { buffer: buffers.world }], [1, sampling.ink], [2, { buffer: buffers.look }], [3, sampling.weave]], "Frame");
  return { layouts, world, buffers, mips, pipelines, bloom, output, smoke, surfaces, frameGroup };
}

// Writes one frame's description into the uniforms and sizes the targets.
function frameUpload(device, parts, targets, { stage, effects }) {
  const { world, buffers, surfaces, smoke, bloom } = parts;
  const worldData = new Float32Array(world.floats), lookData = new Float32Array(lookBlock.floats);
  let occluderMips = null;
  return {
    worldData,
    get occluderMips() { return occluderMips; },
    prepare(frame, width, height) {
      if (surfaces.update(frame.setting, frame.plateIndex, frame.damage) || !occluderMips) {
        smoke.setFigures(surfaces.company.view);
        targets.occluder.resize(stage.plane.width / 2, stage.plane.height / 2);
        occluderMips = parts.mips.groups(targets.occluder.views);
      }
      targets.lit.resize(width, height); targets.scene.resize(width, height); targets.hdr.resize(width, height);
      targets.air.resize(width * frame.quality.air, height * frame.quality.air);
      targets.veil.resize(width * frame.quality.air, height * frame.quality.air);
      bloom.resize(width, height);
      packWorld(worldData, world, { ...frame, plateLod: surfaces.back.lod(frame.setting.plates[0].width, frame.view, width) });
      for (const effect of effects) effect.pack?.(worldData, world, frame);
      packLook(lookData, frame.mood, frame);
      lookData[lookBlock.offset("exposure") + 1] /= Math.max(1, bloom.levels ?? 6);
      device.queue.writeBuffer(buffers.world, 0, worldData);
      device.queue.writeBuffer(buffers.look, 0, lookData);
      surfaces.heights.write(frame.heights.surface, frame.heights.river);
    },
  };
}

export async function stageRenderer(device, { stage, effects = [], format }) {
  const parts = await assemble(device, { stage, effects, format });
  const { world, buffers, pipelines, surfaces, smoke, bloom } = parts;
  const targets = frameTargets(device);
  const groups = passGroups(device, parts.layouts, targets);
  const upload = frameUpload(device, parts, targets, { stage, effects });
  function encode(commands, frame, outputView) {
    const base = [parts.frameGroup, surfaces.group];
    const wet = hasWater(frame, world, upload.worldData);
    const sceneView = wet ? targets.scene.view : targets.lit.view;
    const g = groups(sceneView);
    smoke.advance(commands, frame);
    drawFullscreen(commands, { label: "Card coverage", view: targets.occluder.views[0], pipeline: pipelines.occluder, groups: [...base, g.none] }).end();
    parts.mips.encode(commands, targets.occluder.views, "rgba8unorm", upload.occluderMips);
    drawFullscreen(commands, { label: "Lit stage", view: targets.lit.view, pipeline: pipelines.stage, groups: [...base, g.stage] }).end();
    if (wet) drawFullscreen(commands, { label: "Water", view: targets.scene.view, pipeline: pipelines.water, groups: [...base, g.water] }).end();
    drawFullscreen(commands, { label: "Lit air", view: [targets.air.view, targets.veil.view], pipeline: pipelines.atmosphere, groups: [...base, g.atmosphere] }).end();
    drawFullscreen(commands, { label: "Aerial perspective", view: targets.hdr.view, pipeline: pipelines.aerial, groups: [...base, g.aerial] }).end();
    bloom.encode(commands, targets.hdr.view);
    parts.output.encode(commands, outputView, targets.hdr.view, bloom.view);
  }
  return {
    targets, setPaper: (image) => surfaces.setPaper(image),
    render(frame, outputView, width, height) {
      upload.prepare(frame, width, height);
      const commands = device.createCommandEncoder({ label: "Stage frame" });
      encode(commands, frame, outputView);
      device.queue.submit([commands.finish()]);
    },
    close() {
      surfaces.close(); smoke.close(); bloom.close();
      for (const target of Object.values(targets)) target.close();
      buffers.world.destroy(); buffers.look.destroy();
    },
  };
}
