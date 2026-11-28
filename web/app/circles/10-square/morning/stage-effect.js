// The street shutters on their drum turn their leaves toward the morning.
function streetDrum(rooms, base) {
  const room = rooms.find((r) => r.recess && r.morning);
  if (!room) return [0, 0, 0, 0];
  const { seam, angle } = room.morning;
  return [room.origin + seam - base, Math.cos(angle), Math.sin(angle), 1];
}

export const shutterEffect = {
  id: "street shutters",
  fields: [["streetDrum"]],
  shaders: ["circles/10-square/morning/shutter"],
  hooks: { rearLeaf: "shutterFace" },
  pack(buffer, block, frame) {
    buffer.set(streetDrum(frame.rooms, frame.base), block.offset("streetDrum"));
  },
};
