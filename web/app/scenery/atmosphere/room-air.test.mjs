import assert from "node:assert/strict";
import { test } from "node:test";
import { sourcesOf } from "../../effects/airborne/sources.js";
import { hazeInView, roomAir } from "./room-air.js";

const scenes = Array.from({ length: 64 }, (_, scene) => scene);
const room = (scene) => ({ scene, origin: scene * 960, practicals: [] });
const ambient = (scene) => sourcesOf([room(scene)], { x: scene * 960, w: 960 }).filter((s) => s.id.endsWith("/air"));

test("a room adds airborne matter and haze only when it declares its air", () => {
  const still = scenes.find((scene) => !roomAir(scene));
  const airy = scenes.find((scene) => roomAir(scene));
  assert.deepEqual(ambient(still), [], "a room without air keeps only its painted atmosphere");
  assert.equal(hazeInView([room(still)], { x: still * 960, w: 960 }), null);
  const [emitter] = ambient(airy);
  assert.equal(emitter.kind, roomAir(airy).matter);
  assert.ok(hazeInView([room(airy)], { x: airy * 960, w: 960 })[0] > 0);
});

test("haze thins with the share of the view the airy room still fills", () => {
  const airy = scenes.find((scene) => roomAir(scene) && !roomAir(scene + 1));
  const rooms = [room(airy), room(airy + 1)];
  const inside = hazeInView(rooms, { x: airy * 960, w: 960 })[0];
  const half = hazeInView(rooms, { x: airy * 960 + 480, w: 960 })[0];
  assert.ok(Math.abs(half - inside / 2) < 1e-9);
  assert.equal(hazeInView(rooms, { x: (airy + 1) * 960, w: 960 }), null);
});
