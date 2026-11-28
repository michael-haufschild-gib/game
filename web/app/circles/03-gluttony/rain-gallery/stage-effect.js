// The courtyard beyond the rain gallery darkens and shines where it is wet.
export const courtyardEffect = {
  id: "wet courtyard",
  fields: [["rainBank"]],
  shaders: ["circles/03-gluttony/rain-gallery/mudcourt"],
  hooks: { backdropSurface: "wetCourtyard" },
  pack(buffer, block, frame) {
    const gallery = frame.rooms.find((room) => room.rainBank);
    const at = block.offset("rainBank");
    if (!gallery) { buffer.fill(0, at, at + 4); return; }
    const [x, y, w, h] = gallery.rainBank;
    buffer.set([x + gallery.origin - frame.base, y, w, h], at);
  },
};
