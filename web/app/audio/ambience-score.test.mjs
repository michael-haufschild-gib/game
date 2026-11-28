import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { circleAmbience, hearthBed, houseLayer } from "./ambience-score.js";

const recording = (name) => new URL(`../../assets/audio/${name}.mp3`, import.meta.url);

test("every ambience take the score names is a recording the house ships", () => {
  const layers = [...circleAmbience, houseLayer];
  const named = [...layers.flatMap((l) => [...l.beds, ...l.spots]), hearthBed].flatMap((part) => part.takes);
  const missing = named.filter((name) => !existsSync(recording(name)));
  assert.deepEqual(missing, []);
});

test("spots wait a positive, ordered interval and beds play quietly under the action", () => {
  for (const layer of [...circleAmbience, houseLayer]) {
    for (const spot of layer.spots) assert.ok(spot.every[0] > 0 && spot.every[1] >= spot.every[0], spot.takes[0]);
    for (const bed of layer.beds) assert.ok(bed.gain > 0 && bed.gain <= 0.25, bed.takes[0]);
  }
});
