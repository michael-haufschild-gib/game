export const COLD_SPOON = "The spoon is face down. Mara turns it over. There is the nailhead in the table and her own face in the tin.";

export function leaveColdSpoon(state) {
  const sill = state.players.find((p) => p.role === "sill");
  const x = sill.touchX;
  const y = sill.reachY;
  state.players = [sill];
  state.objects = [{ kind: "spoon", owner: "sill", x, y }];
  state.marks = [{ id: "pins.cold", label: "Lift the spoon from the cold sill", role: "sill",
    x, y, cold: true, focused: false }];
}
