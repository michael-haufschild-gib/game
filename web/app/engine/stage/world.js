import { uniformBlock } from "../gpu/layout.js";

// Fields the engine itself writes. Registered stage effects append their own
// fields after these; view stays first because captures decode it at 0.
export const lightCount = 16;
const coreFields = [
  ["view"], ["atmosphere"], ["lights", lightCount], ["flames", lightCount / 4], ["material"], ["sampling"],
  ["relief", 128], ["origin"], ["nearBounds", 3], ["nearInk", 3], ["riverState"], ["apertures", lightCount],
];

export function worldBlock(effects) {
  return uniformBlock("World", [coreFields, ...effects.map((effect) => effect.fields ?? [])]);
}

const pinpoint = [0, 0, 0, 0], black = [-1200, -1200, 100, 0];

function writeSources(buffer, block, sources) {
  const lights = block.offset("lights"), flames = block.offset("flames"), apertures = block.offset("apertures");
  for (let i = 0; i < lightCount; i++) {
    const source = sources[i];
    buffer.set(source?.lamp ?? black, lights + 4 * i);
    buffer[flames + i] = source?.flame ?? 0;
    const shape = source?.shape ?? pinpoint;
    buffer.set([shape[0], shape[1], shape[2], shape[3]], apertures + 4 * i);
  }
}

function cell(buffer, at, piece, worldX) {
  const t = (worldX - piece.left) / Math.max(0.001, piece.right - piece.left);
  buffer[at] = piece.y0 + (piece.y1 - piece.y0) * t;
  buffer[at + 1] = piece.waterline ?? 0;
  buffer[at + 2] = Math.min(worldX - piece.left, piece.right - worldX);
  buffer[at + 3] = piece.kind;
}

// The floor under each 7.5-unit column of the view, from surveyed spans
// {left, right, y0, y1, waterline, kind} in world units.
export function projectTerrain(buffer, at, spans, left) {
  for (let col = 0; col < 128; col++) buffer.set([423, 0, 100, 0], at + col * 4);
  for (const span of spans) {
    if (span.kind === 3 || span.kind === 5) continue;
    const start = Math.max(0, Math.ceil((span.left - left) / 7.5 - 0.5));
    const end = Math.min(128, Math.ceil((span.right - left) / 7.5 - 0.5));
    for (let col = start; col < end; col++) cell(buffer, at + col * 4, span, left + (col + 0.5) * 7.5);
  }
}

function writePieces(buffer, block, pieces) {
  const bounds = block.offset("nearBounds"), inks = block.offset("nearInk");
  buffer.fill(0, bounds, bounds + 12);
  buffer.fill(0, inks, inks + 12);
  for (const [i, p] of pieces.slice(0, 3).entries()) {
    buffer.set([p.left, p.top, p.width, p.height], bounds + i * 4);
    buffer.set([p.id, p.flip, 0, 0], inks + i * 4);
  }
}

// Everything in the World block that is not owned by an effect. The frame is
// a plain description assembled by the game; the engine does not read rooms.
export function packWorld(buffer, block, frame) {
  const { view, base } = frame;
  buffer.set([480 - view.w / 2, view.y, view.w, view.h], block.offset("view"));
  buffer.set([frame.time, frame.waterline, base - frame.plateIndex * 960, base - frame.surfaceOrigin], block.offset("atmosphere"));
  writeSources(buffer, block, frame.sources);
  buffer.set([...frame.wet, ...frame.daylight], block.offset("material"));
  buffer.set([frame.plateLod ?? 0, 0, 0, 0], block.offset("sampling"));
  projectTerrain(buffer, block.offset("relief"), frame.terrain, base);
  buffer.set([base, Math.min(lightCount, frame.sources.length), ...frame.dry], block.offset("origin"));
  writePieces(buffer, block, frame.pieces);
  buffer.set(frame.river, block.offset("riverState"));
}
