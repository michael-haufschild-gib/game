import { bellPosition } from "./bell.js";

// The bronze bell is cast as a shell: its own normals and patina reflection.
export const bellEffect = {
  id: "bronze bell",
  fields: [["bellPose"]],
  shaders: ["game/compose/bronze"],
  hooks: { castShell: "casting", shellReflection: "patinaReflection" },
  pack(buffer, block, frame) {
    const hung = frame.rooms.some((room) => room.scene === 0);
    const turn = frame.state.houseCall?.shell ?? 0;
    buffer.set(hung ? [bellPosition.x - frame.base, bellPosition.y, Math.cos(turn), Math.sin(turn)] : [0, 0, 0, 0], block.offset("bellPose"));
  },
};
