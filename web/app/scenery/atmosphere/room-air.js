// Air a room holds, by kind: the airborne matter it carries and the haze it
// lends the light. A room without a declaration keeps only the atmosphere
// painted into its plate; nothing is added over it.
// haze: base density, ground mist, mist height, ceiling smoke.
export const airKinds = {
  rain: { matter: "rain", rate: 12, top: 150, spread: 30, haze: [0.02, 0.18, 60, 0] },
  ash: { matter: "ash", rate: 9, top: 94, spread: 110, haze: [0.025, 0.06, 70, 0.08] },
  dust: { matter: "dust", rate: 2.5, top: 94, spread: 110, haze: [0.04, 0, 40, 0] },
  frost: { matter: "frost", rate: 5, top: 94, spread: 110, haze: [0.03, 0.3, 50, 0] },
};

// Rooms whose scenery gives the air a cause: the open storm sky over the
// Styx and the burning wood of the seventh circle. A room's air travels
// with the room when the campaign is reordered.
const declared = new Map([[28, "rain"], [29, "rain"], [42, "ash"], [43, "ash"], [44, "ash"]]);

export const roomAir = (scene) => airKinds[declared.get(scene)] ?? null;

const stageWidth = 960;

// The haze of the rooms in view, each weighted by how much of the view it fills,
// or null when no room in view holds any air.
export function hazeInView(rooms, view) {
  let haze = null;
  for (const room of rooms) {
    const air = roomAir(room.scene);
    if (!air) continue;
    const left = Math.max(view.x, room.origin), right = Math.min(view.x + view.w, room.origin + stageWidth);
    const share = Math.max(0, right - left) / view.w;
    if (share <= 0) continue;
    haze ??= [0, 0, air.haze[2], 0];
    haze[0] += air.haze[0] * share;
    haze[1] += air.haze[1] * share;
    haze[3] += air.haze[3] * share;
  }
  return haze;
}
