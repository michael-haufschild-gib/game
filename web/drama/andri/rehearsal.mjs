import assert from "node:assert/strict";
import { Gestures } from "../../play/gestures-fixture.mjs";

function at(game, kind) {
  const piece = game.play.snapshot().props.find(p=>p.kind===kind && p.visible);
  assert.ok(piece, "Missing Andri fitting "+kind+" in "+game.scene);
  return piece.id;
}
function fit(game, thing, to) { game.dock(at(game,thing),at(game,to)); }
function read(game, thing) { game.inspect(at(game,thing)); }
function record(game) {return game.play.save().drama.family.record;}

function ticket(game) {
  fit(game,900,901);
  assert.equal(record(game)&2,0,"Examining the eye alone cannot identify the bitten fin.");
  fit(game,900,902);
  assert.equal(game.play.snapshot().props.some(p=>p.kind===900&&p.visible),false);
  assert.match(game.play.narrative,/tucks it into her sash/u);
}
function matchMeal(game) {
  fit(game,900,904);
  assert.equal(record(game)&4,0,"The mass-produced watermark can match two different households.");
  fit(game,900,903);
  assert.match(game.play.narrative,/two suppers carried to the lower gallery/u);
}
function reckon(game) {
  fit(game,908,909);
  fit(game,900,906);
  fit(game,900,907);
  assert.equal((record(game)>>10)&3,1,"The clerk’s provisional passenger reading must remain revisable.");
}
function landing(game) {
  fit(game,911,912);
  assert.equal(game.item(at(game,914)).interactive,false);
  fit(game,911,913);
  read(game,914);
  assert.match(game.play.narrative,/swear for my own feet/u);
}
function receipt(game) {
  fit(game,900,916);
  fit(game,900,915);
  assert.equal(game.item(at(game,917)).interactive,false,"The torn sheet was the wrong way up.");
  fit(game,900,905);
  fit(game,900,915);
  read(game,917);
  assert.match(game.play.narrative,/after the bell/u);
}
export function reviseAccount(game) {
  fit(game,908,910);
  assert.match(game.play.narrative,/two hampers/u);
}
export function questionVera(game) {
  fit(game,919,922);
  assert.match(game.play.narrative,/couldn’t see/u);
  assert.equal(record(game)>>16,0);
}
export function hearBina(game) {
  fit(game,918,920);
  assert.match(game.play.narrative,/came ashore at the dye steps/u);
}
export function hearVera(game) { fit(game,919,921); }
const CASES = new Map([[4,ticket],[18,matchMeal],[25,reckon],[29,landing],[51,receipt]]);
export function examineFamily(play,scene) {
  CASES.get(scene)?.(new Gestures(play,scene));
}
