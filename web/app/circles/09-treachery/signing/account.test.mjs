import assert from "node:assert/strict";
import test from "node:test";
import { enter,freshJourney,physicalWalk,Gestures } from "../../../game/testing/gestures-fixture.mjs";
import { sendRoll } from "../../10-square/morning/press-fixture.mjs";
import { justBeforeSigning,beginAt,until,finish } from "./fixture.mjs";

const first=[874,338],second=[882,343],blank=[893,354];
const page=p=>p.snapshot().drama.leaf;
async function witness(p){
  beginAt(p,...first);
  until(p,()=>page(p).ink[0]>.35);
  assert.ok(p.snapshot().drama.players.find(a=>a.role==="silvio").leafHand);
  p.key("Escape");
  assert.deepEqual(page(p).ink,[0,0],"lifting the sheet early must leave neither statement signed");
  beginAt(p,...first);finish(p);
  const again=await freshJourney(p.save());
  assert.deepEqual(page(again).ink,[1,0]);
  beginAt(again,...second);
  until(again,()=>page(again).ink[1]>.56);
  const a=again.snapshot().action;
  assert.ok(Math.abs(a.otherWorldX-a.handWorldX)>9 && a.handY<a.otherY,
    "Mara must hold one paper edge with the other wrist while the nib crosses her own line");
  finish(again);return again;
}
test("the left-handed fiddler leaves its owner's palm and its own shape reaches the clerk's boot and Ada",async()=>{
  const p=await witness(await justBeforeSigning(1));
  assert.equal(page(p).player,8);
  beginAt(p,...blank);
  until(p,()=>page(p).pressed>.55);
  const s=p.snapshot().drama,child=s.players.find(a=>a.role==="child");
  assert.ok(Math.hypot(child.touchX-s.leaf.playerPoint.x,child.reachY-s.leaf.playerPoint.y)<1);
  until(p,()=>p.drama.exchange?.phase==="withdraw");
  until(p,()=>page(p).travel>.3);
  assert.ok(page(p).travel<1,"the signed sheet should cross the join on its moving carriage");
  finish(p);
  physicalWalk(p,62*960+252);
  const press=new Gestures(p,62);
  assert.equal(page(p).player,8);sendRoll(press);
  physicalWalk(p,63*960+813);
  const boot=page(p).boot;
  assert.equal(page(p).paper.y,boot.y);
  beginAt(p,boot.x,boot.y);finish(p);
  assert.equal(p.drama.memory.gifts.get("proof"),"mara");
  physicalWalk(p,62*960+896);
  const pocket=p.snapshot().drama.objects.find(o=>o.kind==="public-roll");
  assert.equal(pocket?.player,8,"the issued print must follow Mara if she turns back before meeting Ada");
  physicalWalk(p,63*960+861);
  const a=p.snapshot().drama.marks[0];beginAt(p,a.x,a.y);finish(p);
  const back=await freshJourney(p.save()),show=back.snapshot().drama;
  const ada=show.players.find(actor=>actor.role==="ada");
  assert.deepEqual(show.leaf.paper,{x:ada.touchX,y:ada.reachY});
  assert.equal(show.leaf.player,8);assert.equal(show.performed,2);
});
test("the bassoon and both signatures survive keyboard use and reopening before the transfer",async()=>{
  const p=await justBeforeSigning(0);
  beginAt(p,...first);finish(p);beginAt(p,...second);finish(p);
  const older=await freshJourney(p.save()),mark=older.snapshot().drama.marks[0];
  for(let i=0;i<80 && older.input.focus!==mark.id;i++)older.key("ArrowDown");
  assert.equal(older.input.focus,mark.id);older.key("Enter");finish(older);
  assert.match(older.narrative,/bassoon/u);
  const returned=await freshJourney(older.save());
  assert.deepEqual(page(returned).ink,[1,1]);
  assert.equal(page(returned).player,14);assert.equal(page(returned).travel,1);
});
test("an older passage on the press rack can deliver without claiming an instrument the old record never witnessed",async()=>{
  const press=await enter(62),p=press.play;
  assert.equal(page(p).issued,true);assert.equal(page(p).player,null);
  sendRoll(press);physicalWalk(p,63*960+835);
  const again=await freshJourney(p.save());
  assert.equal(page(again).player,null);
  assert.equal(again.snapshot().drama.marks[0].leafBeat,3);
  assert.ok(Math.abs(again.snapshot().drama.marks[0].y-again.trail.feet)<5);
});
