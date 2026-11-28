import { inline, shaderModule } from "../gpu/shaders.js";
import { hookDispatchers } from "./hooks.js";
import { lookBlock } from "./look.js";

const shaders = "engine/shaders/";
const library = ["stage/bindings", "stage/world", "stage/river", "stage/costume", "stage/light",
  "stage/foreground", "passes/air-noise"].map((name) => shaders + name);

// One module per stage pass: the generated blocks, the shared stage library,
// every registered effect's WGSL, the hook dispatchers and the pass itself.
// A pass part is a shader key under engine/shaders or inline WGSL.
export function stageModule(device, world, effects, pass) {
  const parts = [
    inline(world.wgsl + lookBlock.wgsl), ...library,
    ...effects.flatMap((effect) => effect.shaders ?? []),
    inline(hookDispatchers(effects)), ...pass.map((part) => (typeof part === "string" ? shaders + part : part)),
  ];
  return shaderModule(device, `Stage: ${pass.join(", ")}`, parts);
}

export function postModule(device, label, names, withLook = false) {
  const parts = [...(withLook ? [inline(lookBlock.wgsl)] : []), shaders + "post/fullscreen", ...names.map((name) => shaders + name)];
  return shaderModule(device, label, parts);
}
