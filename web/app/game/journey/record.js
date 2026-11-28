import { saveDeposition } from "../../circles/05-wrath/apparatus/deposition.js";
import { fanRecord } from "../../circles/06-heresy/apparatus/survey-state.js";
import { savedWorkshops } from "./workshops.js";

export function journeyRecord(journey) {
  const { trail } = journey;
  const chapelPerformance=journey.chapelPerformance.record(journey);
  return {
    version: 2,
    started: journey.started,
    frostHearth: journey.scene===56 ? journey.kitchenExtinguished : undefined,
    houseCall: journey.started && journey.houseCall?.working ? journey.houseCall.age : undefined,
    legacyBefore: journey.legacyBefore,
    actorWorldX: trail.supportScene>=0 ? journey.wasm.actor_get(12) : trail.x,
    posture: trail.posture(),
    feetY: trail.supported ? journey.wasm.actor_get(13) : null,
    cameraX: trail.camera,
    browsing: trail.browsing,
    drama: journey.drama.save(),
    guide: journey.guide.save(),
    deposition: saveDeposition(journey.wasm),
    ...savedWorkshops(journey.workshops),
    ...(chapelPerformance && {chapelPerformance}),
    sightFan: fanRecord(journey.wasm),
    playtest: journey.evidence.save(),
    findings: [...journey.findings],
    locations: journey.rooms.records(),
  };
}
