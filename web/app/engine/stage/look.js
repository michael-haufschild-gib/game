import { uniformBlock } from "../gpu/layout.js";

// The look of the house in view: grade, haze and water.
// Moods are plain data owned by the circles; this is the neutral theatre.
export const lookBlock = uniformBlock("Look", [[
  ["exposure"], ["grade"], ["ambient"], ["paper"],
  ["fog"], ["fogShape"], ["fogMotion"], ["shafts"], ["shaftLights"], ["water"], ["waterLook"],
  ["frame"],
]]);

export const neutralLook = Object.freeze({
  // exposure, bloom mix, vignette, grain
  exposure: [1, 0.035, 0.3, 0.014],
  // contrast (log power about middle grey), saturation, unused, unused
  grade: [1, 1, 0, 0],
  ambient: [1, 1, 1, 0],
  // board fibre, inked edge and relief, stand-off shadow, its drop
  paper: [0.55, 0.6, 0.28, 3],
  // air colour (linear), base density: clear unless a room declares its air
  fog: [0.012, 0.012, 0.012, 0],
  // ground mist, its height, ceiling smoke, depth reach
  fogShape: [0, 40, 0, 1.1],
  // drift x, drift y, noise scale, noise amount
  fogMotion: [3, -1, 0.0045, 0.5],
  // shaft gain, unused, longest march, lamps that cast shafts
  shafts: [0.32, 0, 420, 3],
  // deep water colour (linear), murk
  water: [0.004, 0.005, 0.004, 0.3],
  // reflectivity, roughness, glint gain, transmission
  waterLook: [1, 0.6, 2.4, 0.7],
});

// Lamps that cast shafts through the haze: the strongest in view first.
export function shaftLamps(sources, view, count) {
  const centre = view.x + view.w / 2;
  const ranked = sources.map((source, index) => {
    const [x, , , power] = source.lamp;
    const off = Math.max(0, Math.abs(x - centre) - view.w / 2);
    return { index, weight: power / (1 + off / 120) };
  }).filter((entry) => entry.weight > 0.02).sort((a, b) => b.weight - a.weight);
  return [0, 1, 2, 3].map((slot) => (slot < count ? ranked[slot]?.index ?? -1 : -1));
}

export function packLook(buffer, mood, frame) {
  for (const [field, fallback] of Object.entries(neutralLook)) {
    buffer.set(mood?.[field] ?? fallback, lookBlock.offset(field));
  }
  const shafts = Math.min(4, Math.round((mood?.shafts ?? neutralLook.shafts)[3] * frame.quality.shafts));
  buffer.set(shaftLamps(frame.sources, frame.localView, shafts), lookBlock.offset("shaftLights"));
  buffer.set([frame.time, frame.seed, frame.quality.scale, frame.reducedMotion ? 1 : 0], lookBlock.offset("frame"));
}
