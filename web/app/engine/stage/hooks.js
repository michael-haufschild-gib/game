// Points where a registered stage effect changes how the paper theatre is
// lit. Every hook has an identity default, so the engine renders a bare stage
// with no effects registered, and effects never edit the engine's WGSL.
export const stageHooks = {
  backdropSurface: { params: "p: vec2f, colour: vec3f", returns: "vec3f", fold: "colour" },
  backdropLens: { params: "p: vec2f, colour: vec3f", returns: "vec3f", fold: "colour" },
  servicePanel: { params: "p: vec2f", returns: "bool", any: true },
  panelFace: { params: "p: vec2f", returns: "vec4f", single: "vec4f(0., 0., 1., 0.)" },
  rearLeaf: { params: "p: vec2f, coverage: f32", returns: "vec4f", first: "r.w > 0.", none: "vec4f(0., 0., 1., 0.)" },
  lampOptics: { params: "p: vec2f, i: u32", returns: "f32", first: "r >= 0.", none: "-1." },
  lampHalo: { params: "i: u32", returns: "f32", product: true },
  lampOcclusion: { params: "p: vec2f, lamp: vec4f, i: u32", returns: "f32", product: true },
  castShell: { params: "p: vec2f, alpha: f32, body: f32", returns: "vec4f", first: "r.w > 0.", none: "vec4f(0., 0., 1., 0.)" },
  shellReflection: { params: "p: vec2f, n: vec3f, albedo: vec3f, i: u32", returns: "vec3f", sum: "vec3f(0.)" },
  emission: { params: "p: vec2f, radiance: vec3f, cover: f32", returns: "vec3f", fold: "radiance" },
  stageVeil: { params: "p: vec2f, colour: vec3f, cover: f32", returns: "vec3f", fold: "colour" },
  // Optical depth of condensed water (breath, steam) hanging at p.
  airDensity: { params: "p: vec2f", returns: "f32", sum: "0." },
};

const names = (params) => params.split(",").map((part) => part.split(":")[0].trim());

function body(hook, calls, args) {
  if (hook.fold) {
    const steps = calls.map((fn) => `    v = ${fn}(${args.map((a) => (a === hook.fold ? "v" : a)).join(", ")});`);
    return [`    var v = ${hook.fold};`, ...steps, "    return v;"];
  }
  const invoke = (fn) => `${fn}(${args.join(", ")})`;
  if (hook.any) return [`    return ${calls.map(invoke).join(" || ") || "false"};`];
  if (hook.product) return [`    return ${["1.", ...calls.map(invoke)].join(" * ")};`];
  if (hook.sum) return [`    return ${[hook.sum, ...calls.map(invoke)].join(" + ")};`];
  if (hook.single) return [`    return ${calls.length ? invoke(calls[0]) : hook.single};`];
  const tries = calls.map((fn) => `    { let r = ${invoke(fn)}; if ${hook.first} { return r; } }`);
  return [...tries, `    return ${hook.none};`];
}

function implementations(effects) {
  const table = new Map(Object.keys(stageHooks).map((name) => [name, []]));
  for (const effect of effects) {
    for (const [hook, fn] of Object.entries(effect.hooks ?? {})) {
      if (!table.has(hook)) throw new Error(`${effect.id} implements unknown stage hook ${hook}`);
      table.get(hook).push(fn);
    }
  }
  for (const [name, calls] of table) {
    if (stageHooks[name].single && calls.length > 1) throw new Error(`Stage hook ${name} accepts one effect, got ${calls.join(", ")}`);
  }
  return table;
}

// WGSL for every hook, calling the registered functions in effect order.
export function hookDispatchers(effects) {
  const table = implementations(effects);
  return Object.entries(stageHooks).map(([name, hook]) => {
    const lines = body(hook, table.get(name), names(hook.params));
    return [`fn ${name}(${hook.params}) -> ${hook.returns} {`, ...lines, "}"].join("\n");
  }).join("\n") + "\n";
}
