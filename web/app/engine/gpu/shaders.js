import { houseURL } from "../../boot/paths.js";

// WGSL is addressed by its path under web/app without the extension, for
// example "engine/shaders/stage/light". The packaged theatre embeds every
// source at build time; modules opened directly read the working files.
const loaded = new Map();

async function readSource(key) {
  const packed = import.meta.theatreShaders;
  if (packed) {
    if (!Object.hasOwn(packed, key)) throw new Error(`Missing packaged shader ${key}`);
    return packed[key];
  }
  const response = await fetch(houseURL(`app/${key}.wgsl`));
  if (!response.ok) throw new Error(`Cannot open shader ${key} (${response.status})`);
  return response.text();
}

export function shaderSource(key) {
  if (!loaded.has(key)) loaded.set(key, readSource(key).catch((error) => {
    loaded.delete(key);
    throw error;
  }));
  return loaded.get(key);
}

export async function shaderModule(device, label, parts) {
  const sources = await Promise.all(parts.map((part) => (typeof part === "string" ? shaderSource(part) : part.code)));
  const module = device.createShaderModule({ label, code: sources.join("\n") });
  const info = await module.getCompilationInfo();
  const errors = info.messages.filter((message) => message.type === "error");
  if (errors.length) {
    throw new Error(`${label}: ${errors.map((e) => `${e.lineNum}:${e.linePos} ${e.message}`).join("\n")}`);
  }
  return module;
}

// Inline WGSL produced at run time (generated structs and hook dispatchers).
export const inline = (code) => ({ code });
