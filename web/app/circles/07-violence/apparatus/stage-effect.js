import { writeIron } from "./fire-curtain.js";

// The iron fire curtain and its ports stand between lamps and costumes.
export const fireCurtainEffect = {
  id: "iron curtain",
  fields: [["ironPose", 4], ["ironHull", 4], ["ironPorts", 3], ["ironRays", 4]],
  shaders: ["circles/07-violence/apparatus/fire-curtain"],
  hooks: { lampOcclusion: "curtainLight" },
  pack(buffer, block, frame) {
    writeIron(buffer, block.offset("ironPose"), frame.sources[0]?.curtains ?? [], frame.sources);
  },
};
