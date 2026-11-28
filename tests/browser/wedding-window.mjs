import assert from "node:assert/strict";

export async function readWeddingWindow(page,low,raised,resumed,taken){
  assert.ok(low.props[4].y-raised.props[4].y>78,"The same deck must actually rise past both window marks");
  assert.ok(raised.props[3].interactive);
  assert.equal(taken.props[3].visible,false);
  const sample=await page.evaluate(async poses=>(await import("../tests/browser/wedding-window-probe.mjs")).observeWindow(poses),
    [low,raised,resumed,taken]);
  const [lap,face,restored,after]=sample.hands;
  assert.ok(lap.owner.n>3 && face.owner.n>3 && after.owner.n>3,"The same printed lace remains in the bride's hand");
  assert.ok(lap.owner.x-face.owner.x>8 && lap.owner.y-face.owner.y>5,JSON.stringify(sample));
  assert.ok(face.pane.n>3 && Math.abs((face.pane.x+face.owner.x)/2-sample.lead)<2.2,"The far lace must return from this lead");
  assert.ok(Math.abs(face.owner.y-face.pane.y)<2,"Both pictured corners meet at the same height");
  assert.ok(sample.wiped>6,"Only the raised cloth can clear the breath on the pane");
  assert.ok(Math.abs(restored.owner.x-face.owner.x)<.5 && Math.abs(restored.owner.y-face.owner.y)<.8);
  assert.ok(after.owner.x-face.owner.x>8 && after.owner.y-face.owner.y>5,"Taking Lucia's peg cloth lowers the other woman's hand");
  assert.equal(sample.drift,0,"Waiting at fixed load cannot make a different woman wave from behind the glass");
  return sample;
}
