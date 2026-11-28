import assert from "node:assert/strict";
import test from "node:test";
import { enter,freshJourney,id as fitting,move } from "../../game/testing/gestures-fixture.mjs";
import { batchOnBoard,flouredBoard } from "./kneading.js";
import { atBench } from "./rehearsal.mjs";

const origin=15*960;
function surface(g){
  const room=g.play.snapshot(),pin=room.props.find(p=>p.kind===1202);
  return {room,pin,board:flouredBoard(room.supper,pin)};
}
function waitFor(g,read,message){
  for(let i=0;i<120;i++){
    if(read())return;
    g.wait(.1);
  }
  assert.fail(message);
}
function takeHandle(g){
  const {pin}=surface(g),x=pin.x+25;
  assert.ok(g.play.down(origin+x,pin.y,3));
  waitFor(g,()=>g.play.input.held===pin.id,"The right handle must take Mara’s hand");
  return {id:pin.id,x,pin:pin.x,y:pin.y};
}
function push(g,grip,pinX){
  const x=grip.x+pinX-grip.pin;
  assert.ok(g.play.move(origin+x,grip.y));
  waitFor(g,()=>Math.abs(surface(g).pin.x-pinX)<1,"Mara did not roll the pin to "+pinX);
  return x;
}
function finish(g,grip,x){
  g.play.up(origin+x,grip.y);
  g.settle(grip.id);
}
function openCloth(g){
  const bundle=g.item(fitting(g,1221)),pot=g.item(fitting(g,1205));
  const origin=g.scene*960,hand=[origin+bundle.x-15.4,bundle.y+2.2],lip=[origin+pot.x+12,pot.y-4];
  assert.ok(g.play.down(...hand,3));
  waitFor(g,()=>g.play.input.held===bundle.id,"The blue cloth’s loose corner must also lift the batch");
  g.play.move(...lip);g.play.up(...lip);g.settle(bundle.id);
}

test("a stroke that comes back leaves its furthest crease and its one apron batch on reopening",async()=>{
  const {play}=await enter(15),g=atBench(play,15);
  move(g,1200,107,348);
  const grip=takeHandle(g);
  assert.match(play.narrative,/crease under Mara/);
  push(g,grip,240);
  const stretched=surface(g);
  assert.equal(stretched.board.shape,2);
  assert.equal(stretched.board.empty,false);
  assert.equal(stretched.room.supperParcel,false);
  const x=push(g,grip,161);
  assert.ok(surface(g).board.right>238,"The return pass must preserve the far mark");
  finish(g,grip,x);
  assert.match(play.narrative,/curved print/);
  const saved=play.save(),reopened=await freshJourney(saved);
  const r=reopened.snapshot(),pin=r.props.find(p=>p.kind===1202);
  assert.equal(r.supperParcel,true);
  assert.equal(flouredBoard(r.supper,pin).empty,true);
  assert.ok(Math.abs(pin.x-161)<1 && r.supper.pressRight>.91 && r.supper.pressLeft<.005);
  assert.deepEqual(reopened.save().supper.fields,saved.supper.fields);
});

test("a packed thumb fold stays tied through a nudge, comes out for genuine reshaping, and goes back on cancellation",async()=>{
  const {play}=await enter(15),g=atBench(play,15);
  move(g,1200,107,348);move(g,1202,199,357);
  const before=play.save().supper.fields;
  assert.match(play.narrative,/fat fold/);
  const grip=takeHandle(g);
  push(g,grip,204);
  assert.equal(batchOnBoard(surface(g).room),false);
  push(g,grip,240);
  const working=surface(g);
  assert.equal(working.board.shape,2);
  assert.equal(batchOnBoard(working.room),true);
  assert.deepEqual(play.save().supper.fields,before,"A held preview must leave the durable batch tied");
  play.cancel();g.settle(grip.id);
  assert.deepEqual(play.save().supper.fields,before);
  assert.equal(batchOnBoard(surface(g).room),false);
  assert.ok(surface(g).board.empty);
  const tiny=takeHandle(g);
  finish(g,tiny,push(g,tiny,204));
  assert.match(play.narrative,/folds stay tied/);
  assert.ok(play.snapshot().supperParcel);
});

test("a leftward pass folds across the wet board and an attempted pour away from the pot returns the same tied batch",async()=>{
  const {play}=await enter(17),g=atBench(play,15);
  move(g,1202,239,357);
  assert.match(play.narrative,/dry crust/);
  move(g,1200,107,348);
  move(g,1202,226,357);
  assert.match(play.narrative,/loose edge/);
  const short=surface(g);
  assert.ok(short.board.right>238 && short.board.left>225 && !short.room.supperParcel);
  const long=takeHandle(g);
  finish(g,long,push(g,long,160));
  const hearth=atBench(play,17);
  move(hearth,1221,215,355);
  assert.match(play.narrative,/back into Mara’s apron/);
  assert.equal(play.supper.parcel(),true);
  openCloth(hearth);
  assert.match(play.narrative,/long curled fold slips/);
  const r=play.snapshot();
  assert.equal(r.supperParcel,false);
  assert.equal(r.supper.kettle,1);
});
