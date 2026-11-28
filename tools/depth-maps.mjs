// Depth maps for the painted backcloths, derived from each painting.
//   node tools/depth-maps.mjs status            which maps are current, stale or missing
//   node tools/depth-maps.mjs generate [key…]   make the stale and missing ones (or the named ones)
//   node tools/depth-maps.mjs adopt <dir>       take maps made elsewhere (<dir>/<key>.png or .webp) for the current paintings
// Every map is lined up with its painting before it is stored, and a map that
// cannot be lined up convincingly is rejected.
// A map is recorded with the fingerprint of the painting it came from
// (web/app/scenery/plates/depth-sources.js). The game ignores a map whose
// painting has changed, so editing a plate never shows a misaligned depth.
import { execFileSync, spawn } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fingerprint } from "../web/app/scenery/plates/depth.js";
import { depthSources } from "../web/app/scenery/plates/depth-sources.js";
import { wing } from "../web/app/scenery/plates/wings.js";
import { bestFit, edges, projection } from "./depth-align.mjs";

const web = new URL("../web/", import.meta.url).pathname;
const sourcesFile = new URL("../web/app/scenery/plates/depth-sources.js", import.meta.url);
const painting = (key) => join(web, "assets", key + ".webp");
const depthMap = (key) => join(web, "assets/depth", key + ".webp");

function plateKeys() {
  const keys = new Set();
  for (let scene = 0; scene < 512; scene++) keys.add(wing(scene)[0]);
  return [...keys];
}

async function state(key) {
  const current = fingerprint(await readFile(painting(key)));
  if (!existsSync(depthMap(key)) || !depthSources[key]) return { key, current, state: "missing" };
  return { key, current, state: depthSources[key] === current ? "current" : "stale" };
}

function run(command, args, options = {}) {
  return new Promise((resolve) => {
    const child = spawn(command, args, { ...options, stdio: ["ignore", "pipe", "pipe"] });
    let out = "";
    child.stdout.on("data", (d) => (out += d));
    child.stderr.on("data", (d) => (out += d));
    const timer = setTimeout(() => child.kill("SIGTERM"), 9 * 60 * 1000);
    child.on("close", (code) => { clearTimeout(timer); resolve({ code, out }); });
  });
}

const prompt = (name) => `The attached image is a painted theatre backdrop (${name}.png in the current directory). Use your image generation tool in EDIT mode with this image as the reference to produce its monocular DEPTH MAP, then align it to the input and save it as ${name}-depth.png in the current directory at EXACTLY the input's pixel size.
Requirements: grayscale only; near surfaces WHITE, far surfaces BLACK, smooth gradients, sky and distant landscape darkest; EXACTLY the same framing, composition, geometry and aspect ratio as the input (pixel-aligned: every arch, column, floor edge, balcony, window and stage lip must sit at the same position); the stage floor and front lip at the bottom are the nearest surfaces; no added objects, no text, no shading from lighting — only distance. Verify alignment by overlaying it on the input before finishing. Print the output's pixel dimensions. Do nothing else.`;

// Below this agreement between the map's edges and the painting's, the map
// is not trusted: the plate keeps the depth implied by its floor line.
const TRUSTED = 0.3;
const PROBE = { width: 256, height: 144 };

function edgesOf(path) {
  const gray = execFileSync("magick", [path, "-colorspace", "Gray", "-resize", `${PROBE.width}x${PROBE.height}!`,
    "-blur", "0x0.7", "-depth", "8", "gray:-"], { maxBuffer: 1 << 24 });
  return edges(Float32Array.from(gray), PROBE.width, PROBE.height);
}

// Lines the map up with its painting, then stores it at half the painting's
// resolution, which is plenty for haze distance.
async function store(depth, key) {
  const size = (await run("magick", ["identify", "-format", "%wx%h", painting(key)])).out.trim();
  const [w, h] = size.split("x").map(Number);
  const fit = bestFit(edgesOf(painting(key)), edgesOf(depth), PROBE.width, PROBE.height);
  if (fit.score < TRUSTED) return { stored: false, fit };
  await mkdir(dirname(depthMap(key)), { recursive: true });
  const done = await run("magick", [depth, "-colorspace", "Gray", "-resize", `${w}x${h}!`, "-virtual-pixel", "Edge",
    "-distort", "AffineProjection", projection(fit, PROBE, { width: w, height: h }), "+repage",
    "-resize", `${w >> 1}x${h >> 1}!`, "-quality", "88", depthMap(key)]);
  if (done.code !== 0) throw new Error(`Cannot store the depth map for ${key}: ${done.out}`);
  return { stored: true, fit };
}

const describe = (fit) => `agreement ${fit.score.toFixed(2)}, scale ${fit.sx.toFixed(3)}×${fit.sy.toFixed(3)}, offset ${fit.tx},${fit.ty}`;

async function attemptOne(key, name, work) {
  await run("codex", ["exec", "--skip-git-repo-check", "--sandbox", "workspace-write", prompt(name), "-i", name + ".png"], { cwd: work });
  const depth = join(work, name + "-depth.png");
  if (!existsSync(depth)) {
    console.log(`${key}: no map made`);
    return false;
  }
  const { stored, fit } = await store(depth, key);
  console.log(`${key}: ${stored ? "stored" : "rejected"} (${describe(fit)})`);
  return stored;
}

async function generateOne(key) {
  const name = key.replace("/", "__");
  const work = await mkdtemp(join(tmpdir(), "ninth-bell-depth-"));
  try {
    await run("magick", [painting(key), join(work, name + ".png")]);
    for (let attempt = 1; attempt <= 2; attempt++) {
      if (await attemptOne(key, name, work)) return true;
    }
    return false;
  } finally {
    await rm(work, { recursive: true, force: true });
  }
}

async function record(updates) {
  const next = { ...depthSources, ...updates };
  const lines = Object.keys(next).sort().map((key) => `  ${JSON.stringify(key)}: ${JSON.stringify(next[key])},`);
  await writeFile(sourcesFile, `// Written by tools/depth-maps.mjs: the fingerprint of the painting each depth
// map in web/assets/depth was made from. Do not edit by hand.
export const depthSources = {
${lines.join("\n")}
};
`);
}

// The game reads depth-sources.js from its bundle; until it is rebuilt, a
// regenerated plate keeps the depth implied by its floor line.
const bundleNote = "Run make bundle so the game carries the new fingerprints.";

async function adopt(all, dir) {
  const updates = {};
  for (const s of all) {
    const made = [".png", ".webp"].map((ext) => join(dir, s.key + ext)).find(existsSync);
    if (!made) continue;
    const { stored, fit } = await store(made, s.key);
    console.log(`${stored ? "adopted " : "rejected"} ${s.key} (${describe(fit)})`);
    if (stored) updates[s.key] = s.current;
  }
  await record(updates);
  console.log(`Adopted ${Object.keys(updates).length} depth maps. ${bundleNote}`);
}

async function main([command = "status", ...rest]) {
  const all = await Promise.all(plateKeys().map(state));
  if (command === "status") {
    for (const s of all) console.log(`${s.state.padEnd(8)} ${s.key}`);
    return;
  }
  if (command === "adopt") return adopt(all, rest[0]);
  if (command !== "generate") throw new Error("Usage: node tools/depth-maps.mjs status | generate [key…] | adopt <dir>");
  const wanted = rest.length ? all.filter((s) => rest.includes(s.key)) : all.filter((s) => s.state !== "current");
  let made = 0;
  for (const s of wanted) {
    if (await generateOne(s.key)) { await record({ [s.key]: s.current }); console.log(`made     ${s.key}`); made++; }
    else console.log(`failed   ${s.key}`);
  }
  if (made) console.log(bundleNote);
}

await main(process.argv.slice(2));
