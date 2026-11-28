// What each circle sounds like when nobody is acting: room-tone beds made
// of several short takes, and occasional sounds placed at random. Per circle
// only, never per room or puzzle state, so rooms can change freely.
const takes = (name, count) => Array.from({ length: count }, (_, i) => `ambience/${name}-${i + 1}`);
const spot = (name, gain, every, count = 2) => ({ takes: takes(name, count), gain, every });
const bed = (name, gain, count = 3) => ({ takes: takes(name, count), gain });

export const circleAmbience = [
  { beds: [bed("limbo-drowned-gallery", 0.14, 2), bed("limbo-waiting-murmur", 0.06, 2)],
    spots: [spot("limbo-vault-drop", 0.22, [9, 20]), spot("paper-flutter", 0.16, [26, 60]), spot("bell-under-water", 0.12, [45, 110])] },
  { beds: [bed("lust-fly-loft-wind", 0.16)],
    spots: [spot("lust-batten-creak", 0.24, [12, 26]), spot("fly-line-settle", 0.2, [18, 45]), spot("paper-flutter", 0.16, [24, 55])] },
  { beds: [bed("gluttony-roof-rain", 0.15)], spots: [spot("gluttony-ceiling-drip", 0.24, [7, 16])] },
  { beds: [bed("greed-countinghouse", 0.14)], spots: [spot("greed-pivot-groan", 0.26, [14, 30])] },
  { beds: [bed("wrath-styx-reeds", 0.15)], spots: [spot("wrath-far-deputation", 0.16, [18, 40])] },
  { beds: [bed("heresy-prompt-tombs", 0.13)],
    spots: [spot("heresy-charred-page", 0.2, [15, 35]), spot("paper-flutter", 0.14, [30, 70])] },
  { beds: [bed("violence-red-river", 0.14)], spots: [spot("violence-curtain-cable", 0.22, [20, 45])] },
  { beds: [bed("fraud-print-quarter", 0.14)],
    spots: [spot("fraud-sheet-hung", 0.2, [10, 24]), spot("paper-flutter", 0.16, [24, 55])] },
  { beds: [bed("treachery-ice-dock", 0.1, 2), bed("treachery-frozen-breath", 0.05, 2)],
    spots: [spot("treachery-ice-groan", 0.2, [16, 38])] },
  { beds: [bed("square-morning", 0.13)], spots: [spot("square-shop-bell", 0.16, [25, 60])], open: true },
];

// Under every circle but the open square: the house itself.
export const houseLayer = {
  beds: [bed("house-drone", 0.06, 2)],
  spots: [spot("house-settle", 0.24, [30, 70]), spot("far-gallery-sigh", 0.15, [60, 150])],
};

export const hearthBed = bed("hearth-draught", 0.12, 2);
