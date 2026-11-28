import assert from "node:assert/strict";

const BANK = 28 * 960;
const WEST = BANK + 282;
const EAST = BANK + 703;

export function ferryDirection(play, destination) {
  if (!play.findings.has(28)) return 0;
  if (play.trail.x <= WEST && destination >= EAST) return 1;
  if (play.trail.x >= EAST && destination <= WEST) return -1;
  return 0;
}

export function crossWitnessFerry(g, direction, walkTo) {
  const east = direction === 1;
  walkTo(east ? WEST : EAST);
  const waitingOnOtherBank = east ? g.item(3).x > 358 : g.item(3).x < 620;
  if (waitingOnOtherBank) {
    g.inspect(east ? 7 : 8);
    g.wait(7);
  }
  const bow = g.item(3);
  g.tap(bow.x + 21, bow.y - 7);
  g.wait(3.5);
  assert.equal(g.play.trail.supportScene, 28, "Mara must board the hull before taking the helm");
  g.move(1, g.item(1).x, g.item(3).y - (east ? 2 : 23));
  g.wait(6);
  assert.equal(g.play.trail.supportScene, 28);
  assert.ok(east ? g.item(3).x > 632 : g.item(3).x < 346, "The current must take the occupied hull across");
  walkTo(east ? EAST : WEST);
  assert.equal(g.play.trail.supportScene, -1, "Mara must step onto the timber landing");
}
