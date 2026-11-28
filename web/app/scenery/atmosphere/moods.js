// The grade of each circle: contrast, saturation, the colour any air takes on,
// and how its water looks. Per circle, never per
// room or puzzle. Whether there is air at all is a room's own declaration.
// Colours are written as painted (sRGB hex) and converted to linear here.
const linear = (hex, gain = 1) => [0, 2, 4].map((i) => ((parseInt(hex.slice(1 + i, 3 + i), 16) / 255) ** 2.2) * gain);

// The paintings carry each circle's colour; a mood only leans on it, with
// contrast and saturation near 1, so a backcloth under the house's plain light
// still shows as it was painted. The mood also gives the colour any air in the
// circle takes on and the look of its water.
function mood({ saturation = 1, contrast = 1, air, wind, water, waterLook, ambient = 1, shafts = 0.34 }) {
  return {
    exposure: [1, 0.045, 0.22, 0.012],
    grade: [contrast, saturation, 0, 0],
    ambient: [ambient, ambient, ambient, 0],
    fog: [...linear(air, 0.32), 0], fogShape: [0, 40, 0, 1.1],
    fogMotion: [wind, -1, 0.0045, 0.55],
    shafts: [shafts, 0, 420, 3],
    water: [...linear(water, 0.6), waterLook[3]], waterLook: [waterLook[0], waterLook[1], waterLook[2], 0.7],
  };
}

// Water: reflectance, roughness, glint, murk.
export const circleMoods = [
  mood({ saturation: 1, contrast: 1.03, air: "#43554D", wind: 3,
    water: "#1E3A33", waterLook: [1.1, 0.35, 2.6, 0.25] }),
  mood({ saturation: 1, contrast: 1, air: "#6A5878", wind: 20,
    water: "#1A1420", waterLook: [1, 0.6, 2.2, 0.3] }),
  mood({ saturation: 1, contrast: 1.02, air: "#56605A", wind: -6,
    water: "#3A4440", waterLook: [0.55, 0.9, 1.6, 0.6] }),
  mood({ saturation: 1, contrast: 1.05, air: "#4F5541", wind: 4,
    water: "#0C110F", waterLook: [0.9, 0.4, 2.4, 0.5] }),
  mood({ saturation: 1, contrast: 1.04, air: "#5A6570", wind: 10,
    water: "#0A0E12", waterLook: [1.15, 0.7, 2.8, 0.2] }),
  mood({ saturation: 1, contrast: 1.05, air: "#4A3B31", wind: -2,
    water: "#120A08", waterLook: [0.9, 0.5, 2.2, 0.4] }),
  mood({ saturation: 1.04, contrast: 1.03, air: "#6D6370", wind: -11,
    water: "#3A0E0C", waterLook: [0.5, 0.8, 1.6, 0.9] }),
  mood({ saturation: 0.97, contrast: 1, air: "#67616D", wind: -4,
    water: "#120D17", waterLook: [0.95, 0.4, 2.2, 0.5] }),
  mood({ saturation: 0.94, contrast: 1.03, air: "#8495A2", wind: 5,
    water: "#0D1820", waterLook: [1.1, 0.25, 2.6, 0.3] }),
  mood({ saturation: 1, contrast: 1, air: "#9AA3AA", wind: 2,
    water: "#2A3238", waterLook: [1, 0.5, 2, 0.4], shafts: 0.22 }),
];

const mix = (a, b, t) => a.map((value, i) => value + (b[i] - value) * t);

// The grade between two circles, share being how much of the far one is seen.
export function moodBetween(near, far, share) {
  if (share <= 0 || near === far) return circleMoods[near];
  const a = circleMoods[near], b = circleMoods[far], result = {};
  for (const field of Object.keys(a)) result[field] = mix(a[field], b[field], share);
  return result;
}

// The same grade, with the haze of whatever air the rooms in view hold.
export function withAir(mood, haze) {
  if (!haze) return mood;
  const [density, ground, height, shelf] = haze;
  return { ...mood, fog: [mood.fog[0], mood.fog[1], mood.fog[2], density], fogShape: [ground, height, shelf, mood.fogShape[3]] };
}
