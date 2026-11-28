import { courtyardEffect } from "../../circles/03-gluttony/rain-gallery/stage-effect.js";
import { chapelEffect } from "../../circles/06-heresy/chapel-air/stage-effect.js";
import { shutterEffect } from "../../circles/10-square/morning/stage-effect.js";
import { frostEffect } from "../../cast/shades/stage-effect.js";
import { mistEffect } from "../../effects/breath/stage-effect.js";
import { hearthEffect } from "../../effects/hearth/stage-effect.js";
import { fireCurtainEffect } from "../../circles/07-violence/apparatus/stage-effect.js";
import { ferryEffect } from "../../scenery/practicals/stage-effect.js";
import { servicePanelEffect } from "../../scenery/upstage/stage-effect.js";
import { bellEffect } from "./bell-effect.js";

// Everything that changes how the WebGPU stage is lit, in the order its
// hooks run. The engine composes their fields, WGSL and packers.
export const stageEffects = [
  courtyardEffect, frostEffect, servicePanelEffect, shutterEffect, fireCurtainEffect,
  bellEffect, hearthEffect, chapelEffect, ferryEffect, mistEffect,
];
