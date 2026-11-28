import assert from "node:assert/strict";
import test from "node:test";
import { enter,freshJourney,physicalWalk } from "../../../game/testing/gestures-fixture.mjs";
import { at,cue,origin,seated,settle,use } from "./fixture.mjs";

test("Mara really loads the raised toe; an unfinished drag returns to both rebates before she and the girl re-open it",async()=>{
  const p=await seated();at(p,728);
  const {x,y}=p.snapshot().drama.marks[0];p.down(origin+x,y,9);
  p.move(origin+x,y-33);let work=null;
  for(let i=0;i<240;i++){
    p.tick(1/60);if(p.wasm.orchestra_get(0)>.32){work=p.snapshot();break;}
  }
  assert.equal(work?.action.phase,"work");
  assert.ok(work.action.load>.6 && work.floorY===423);
  assert.ok(Math.abs(work.action.handWorldX-origin-x)<8);
  const child=work.drama.players.find(person=>person.role==="child");
  assert.ok(Math.abs(child.touchX-(810-11*work.drama.orchestra[0]))<1.1);
  p.up(origin+x,y-33);
  for(let i=0;i<140;i++)p.tick(1/60);
  assert.equal(p.drama.book.has(6),false);assert.equal(p.wasm.orchestra_get(6),1);
  use(p,810,408);assert.equal(p.wasm.orchestra_get(2),1);
  assert.ok(Math.abs(p.trail.x-origin-853)<3 && p.floorY===409);
  assert.match(p.narrative,/eighteen/u);
  const horn=p.snapshot().drama.marks.find(m=>m.player===4);
  use(p,horn.x,horn.y);
  assert.match(p.narrative,/horn has a pencil line/u);
  assert.equal(p.drama.book.get(6).length,1);
  assert.ok(Math.abs(p.wasm.orchestra_get(29))>.01);
  cue(p);cue(p);use(p,926,404);
  assert.equal(p.drama.finished(6),true);assert.equal(p.drama.book.get(6)[2],0);
  assert.ok(p.snapshot().gateWorldX>origin+960);
  assert.ok(p.wasm.orchestra_get(3)>.97);
});
test("both instrument endings survive an old save, and a revised early fold leaves the full orchestra as she seated it",async()=>{
  const seeded=await seated();
  for(const pick of [0,1]){
    const p=await freshJourney(seeded.save());use(p,926,405);cue(p);cue(p,pick);cue(p);
    assert.equal(p.drama.book.get(6)[2],pick);
    const old=p.save();delete old.paperorchestra;
    const restored=await freshJourney(old);
    assert.ok(restored.paperorchestra.data[6]===1 && restored.paperorchestra.data[3]===1);
    physicalWalk(restored,2*960+147);
    for(let i=0;i<3;i++)cue(restored);
    const cuff=restored.snapshot().drama.marks.find(m=>m.encore==="punch");
    use(restored,cuff.x,cuff.y);
    for(const revision of [1,0,1])cue(restored,revision);
    const back=await freshJourney(restored.save());
    assert.equal(back.snapshot().drama.earlyFold,1);
    assert.equal(back.drama.book.get(2)[2],0);
    assert.equal(back.drama.book.get(6)[2],pick);
  }
});
test("the witnessed paper prop survives a mid-show reload and Tab can dispatch the real timber from its older mark",async()=>{
  const p=await seated();const old=p.save();
  delete old.paperorchestra;
  const opening=await freshJourney(old);
  const expected=opening.snapshot().drama.marks[0];
  for(let i=0;i<18&&opening.input.focus!==expected.id;i++)opening.key("Tab");
  assert.equal(opening.input.focus,expected.id);opening.key("Enter");settle(opening);
  const held=opening.save();delete held.paperorchestra;
  const back=await freshJourney(held);
  assert.equal(back.wasm.orchestra_get(2),1);
  assert.match(back.snapshot().drama.marks[0].label,/broken pencil/u);
});


test("the uncounted row gives up a glimpse and holds no weight for a performance",async()=>{
  const {play:p}=await enter(6);
  const before=p.snapshot().gateWorldX;
  use(p,810,409);
  assert.match(p.narrative,/hasn’t counted my seat/u);
  for(let i=0;i<120;i++)p.tick(1/60);
  assert.equal(p.wasm.orchestra_get(6),1);
  assert.equal(p.wasm.orchestra_get(2),0);
  assert.equal(p.drama.book.has(6),false);
  assert.equal(p.snapshot().gateWorldX,before);
});
