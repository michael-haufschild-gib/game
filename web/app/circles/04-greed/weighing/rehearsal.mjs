import assert from "node:assert/strict";
import { handhold } from "../../../game/input/handholds.js";
import { bench } from "./geometry.js";

// A finger dragged from a visible handle keeps the offset of the point Mara
// picked up. A second tap would mean something else whenever it landed on
// the selected bronze itself, so the rehearsal always drags the handle.
export function slide(g,id,dx){
  const grip=handhold(g.scene,g.item(id)),x=g.origin+grip.x;
  g.play.down(x,grip.y,5);
  assert.equal(g.play.snapshot().action?.propId,id,"The painted handle must select fitting "+id+" in scene "+g.scene);
  // A finger must travel past the touch slop before the press counts as a
  // drag, so a short adjustment overshoots and comes back.
  const swing=Math.abs(dx)>6?dx/2:dx+(dx<0?-6:6);
  g.play.move(x+swing,grip.y);
  g.play.up(x+dx,grip.y);
  assert.ok(g.settle(id),"Mara never took hold of fitting "+id+" in scene "+g.scene);
}

// The length of a hook's arm along the beam, however the beam tilts.
const arm=(g,id)=>Math.abs(g.item(id).x-g.item(6).x)/Math.cos(g.item(6).angle);

// Pulled out to the tip of the beam, a hook rests against its own end stop:
// pulling it further leaves its arm as it is.
export function hookToTip(g,id){
  const pan=g.item(id),tip=bench.tips[pan.x<g.item(6).x?0:1];
  slide(g,id,tip-pan.x);
  const reached=arm(g,id);
  slide(g,id,Math.sign(tip-g.item(6).x)*12);
  assert.ok(Math.abs(arm(g,id)-reached)<0.05,"Hook "+id+" stopped short of its end stop: its arm grew from "+reached.toFixed(2)+" to "+arm(g,id).toFixed(2));
}

export function slugToScratch(g){
  slide(g,2,bench.scratch-g.item(2).x);
}

export function boxToBoard(g){
  const [left,right]=bench.boards.box;
  g.move(3,(left+right)/2,bench.boardY);
  assert.equal(g.item(3).state,0,"The patrons’ box must leave the bronze for its own board");
}

// The visitor’s honest datum: the box on its board, both empty hooks out at
// equal distances and the slug over its scratch.
export function levelEmptyScale(g){
  boxToBoard(g);hookToTip(g,0);hookToTip(g,1);slugToScratch(g);
  g.wait(2);
  assert.equal(g.play.wasm.meter(8),1,"Both empty pans must hang level on their datum");
}
