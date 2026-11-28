import { chapelFloats, writeChapel } from "./uniform.js";

// Smoke in the chapel and the reading hood that shapes its lamp.
const airSlots = (chapelFloats - 4 - 20) / 4;

export const chapelEffect = {
  id: "smoky chapel",
  fields: [["chapel"], ["chapelAir", airSlots], ["chapelTransmission", 5]],
  shaders: ["circles/06-heresy/chapel-air/chapel"],
  hooks: { lampOptics: "hoodOptics", stageVeil: "chapelHaze" },
  pack(buffer, block, frame) {
    writeChapel(buffer, block.offset("chapel"), frame.rooms, frame.sources, frame.base);
  },
};
