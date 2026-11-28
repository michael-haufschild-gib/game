import { houseLine, readingSeconds, sceneName } from "./script.js";
import { saveDeposition } from "../../circles/05-wrath/apparatus/deposition.js";
import { fanRecord } from "../../circles/06-heresy/apparatus/survey-state.js";
import { movingFloor } from "./rides.js";
import { crossingPose } from "./threshold-reading.js";
import { placePromptLight } from "../../scenery/practicals/prompt/custody.js";
import { stepReceivers,workshopScenery } from "./workshops.js";
import { dressSilvio } from "../../cast/costume/wardrobe/custody.js";
import { styxWitness } from "../../circles/05-wrath/styx/witness.js";
import { visibleTrial } from "../../circles/08-fraud/forged-ink/sight.js";

function workingSides(j,room,action) {
  // A shelf remains in its set when the operator's boots cross the join.
  room.action = action?.room === room.scene ? action : null;
  room.showMara = room.scene === j.scene;
  room.actorAction = room.showMara ? action : null;
  room.facing = (room.actorAction ?? room.action)?.facing ?? j.trail.facing;
}

function localAir(j,room){
  if(room.scene===14){
    room.rainCompany=j.wet.river.court.picture(room);
    if(room.props.length)room.feastLinen=j.feastLinen.picture(room.props[0].x);
  }
  if(room.scene===36 && room.promptBearer==="silvio")room.crosswind=j.wasm.chapel_crosswind;
  if(room.scene===36 || j.chapelPerformance.windCap && (room.companion || room.drama.pinnedGuide)){
    room.chapelPerformance=j.chapelPerformance;
  }
}

function prepareRoom(j, room, action, locomotion) {
  room.sceneName = sceneName(room.scene);
  room.actorX = j.trail.x - room.origin;
  room.locomotion = locomotion;
  room.basins=j.wet.basins.profile(j,room.scene);
  room.terrain = j.trail.terrain(room.scene);
  if(room.scene===28 || room.scene===34)room.styx=styxWitness(j,room);
  room.ride = movingFloor(j.wasm,room.scene,true);
  workingSides(j,room,action);
  room.deposition = saveDeposition(j.wasm);
  room.sightFan = fanRecord(j.wasm);
  room.windwalk=j.windwalk.picture(room.scene);
  room.supperParcel=j.supper.parcel();
  room.pocketProof=j.backcourt.inPocket();
  if(room.showMara)room.millPinch=j.millPinch;
  workshopScenery(room,j.workshops);
  if(room.hearing)room.hearing.voices=room.acoustics;
  room.kitchenExtinguished = j.kitchenExtinguished;
  if (room.scene===18) room.effluent=j.wet.circuits.effluent;
  room.floorY = j.floorY;
  room.started = j.started;
  if(room.scene<7)room.lowerRowNamed=j.findings.has(6);
  room.travel = 0;
  room.passed = j.findings.has(room.scene);
  room.crossingClosed = !room.passed;
  room.viewWidth = j.trail.width;
  room.drama = j.drama.stage(j, room.scene);
  j.jettyvoices.project(room);
  room.companion = j.guide.pose(j,room);
  dressSilvio(j,room);
  placePromptLight(j,room);
  localAir(j,room);
  if (room.isEpilogue) {
    room.complete = room.drama.resting;
    room.crossingClosed = false;
    room.progress = (j.drama.book.get(63)?.length ?? 0) / 4;
  }
}

function workingPose(j) {
  return j.houseCall?.pose() ?? j.input.action?.pose() ?? j.drama.exchange?.pose(j.trail)
    ?? j.hands.waterPose() ?? crossingPose(j) ?? j.lastshirt.pose(j) ?? j.drama.boards?.loadedPose(j);
}

export function frame(j, width) {
  j.trail.resize(width);
  const ids = j.trail.visible();
  const actorRoom = j.scene;
  const read = ids.includes(actorRoom) ? ids : [...ids, actorRoom];
  j.rooms.select(j.input.room);
  const action = workingPose(j);
  const locomotion = j.trail.locomotion();
  const snapshots = j.rooms.snapshots(read, j.input, j.trail.frontier);
  for (const room of snapshots) prepareRoom(j, room, action, locomotion);
  return {
    ...snapshots.find((r) => r.scene === actorRoom),
    locations: snapshots.filter((r) => ids.includes(r.scene)),
    actorWorldX: j.trail.x,
    action,
    locomotion,
    cameraX: j.trail.camera,
    houseCall:j.houseCall?.picture(),
    gateWorldX: j.trail.gate,
    routeEnd: j.trail.routeEnd,
    frontierStop: j.solved && j.scene === j.rooms.count - 1 && j.rooms.count < 64,
    surface: j.wet.profile(),
    surfaceField: j.wet.field(),
    riverField:j.wet.river.field(),
    riverOrigin:j.wasm.river_origin?.() ?? 0,
    surfaceY: j.wet.surfaceY,
    surfaceOrigin: j.wasm.surface_origin?.() ?? 0,
    narrative: j.narrative,
  };
}

// The prompt lamp docks once the kitchen is out or its keeper has taken it.
function watchKitchen(j) {
  if(j.wasm.meter(8))j.kitchenExtinguished=true;
  j.promptDocked=j.kitchenExtinguished || Boolean(j.wasm.meter(9));
}

function stepRoom(j, index, dt) {
  j.rooms.select(index);
  if(index===51)j.wasm.ink_sight?.(visibleTrial(j));
  j.wasm.step(dt);
  if(index===14)j.feastLinen.step(dt,j.presentation?.reducedMotion??false);
  if(index===15)j.millPinch=j.wasm.meter(41);
  j.understudy.sample(j,index);
  j.woodland.sample(j,index);
  if (j.started) j.wet.sample(j,index,dt);
  if (index === 61) watchKitchen(j);
  j.checkSolved(index);
}

export function stepWorld(j, dt) {
  j.ashwood.tick(j,dt);
  j.breakwater.tick(j,dt);
  j.wicket.tick(j,dt);
  j.understudy.tick(j,dt);
  j.woodland.tick(j,dt);
  const active = new Set([j.scene, j.input.room, ...j.trail.visible()]);
  if(!active.has(14))j.feastLinen.present=false;
  for (const index of active) {
    if (j.rooms.known.has(index)) stepRoom(j,index,dt);
    else if(index===29){j.rooms.select(index);j.wasm.step(dt);}
  }
  j.drama.chorus.pump(j);
  stepReceivers(j,dt);
  j.supper.reconcile(j);
  j.rooms.select(j.scene);
  advanceWater(j, dt);
}

function advanceWater(j, dt) {
  j.wasm.surface_follow?.(j.trail.camera);
  j.wet.wake(j);
  j.wet.tick(dt);
  j.wet.river.tick(j,dt);
}

export function traverse(j, dt) {
  const previous = j.scene;
  if (j.continueFrom !== null) j.cueAge += dt;
  if (j.continueFrom !== null && j.cueAge >= readingSeconds(j.narrative)) {
    j.continueFrom = null;
    j.advance();
  }
  j.hands.tick(dt);
  j.input.tick(dt);
  j.drama.tick(j, dt);
  j.trail.tick(dt, Boolean(j.input.pointer));
  j.guide.tick(j,dt);
  if (j.scene === previous) return;
  if(j.drama.last?.scene===previous)j.drama.last=null;
  j.rooms.visit(j.scene);
  if (!j.input.action && !j.input.pointer) {
    j.input.focus = -1;
    j.input.room = j.scene;
    j.line(houseLine(j));
  }
  j.store();
}
