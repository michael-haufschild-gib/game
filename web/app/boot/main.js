import { stageClock } from "../engine/core/clock.js";
import { projectionSize,viewport } from "../engine/viewport.js";
import { createJourney } from "../game/journey/journey.js";
import { connectHands, connectKeys, interfaceView } from "../game/input/interface.js";
import { createStage } from "../game/compose/scene.js";
import { houseProjection } from "../game/compose/projection.js";
import { circlesAt } from "../game/compose/circles.js";
import { decodePlate, platePath, sceneryLibrary } from "../scenery/plates/places.js";
import { soundDesign } from "../audio/sound.js";
import { expectedRoom,journeyKey,readStored } from "./arrival-state.js";
import { withColdHearth } from "../circles/09-treachery/frost-kitchen/hearth.js";
import { approachWicket,dressWicketFor } from "../circles/08-fraud/wicket/wardrobe.js";
export { winterPoster } from "../scenery/plates/winter-print.js";

const ui = interfaceView();

function write(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); }
  catch { ui.loading("Progress is available for this visit."); }
}

function createMusic() {
  const muted = readStored("ninth-bell.muted") === true;
  ui.mute(muted);
  const audio = soundDesign(muted, (value) => {
    ui.mute(value);
    write("ninth-bell.muted", value);
  });
  ui.sound.addEventListener("click", () => audio.toggle());
  return audio;
}

function frames(journey, stage, projection, scenery, viewState, audio) {
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  // Phones present at most 90 frames a second; a desktop paints every refresh.
  const clock=stageClock({ceiling:matchMedia("(pointer: coarse)").matches?90:165});
  let time = 0;
  let id = 0;
  const draw = (now) => {
    journey.drama.ensemble.reduced=motion.matches;
    const dt=clock.advance(now,projection.ready,seconds=>{time+=seconds;journey.tick(seconds);});
    if (dt!==null) {
      ui.stageLayout(journey.started);
      const size = viewport(projection.canvas,480,journey.started);
      const snapshot = journey.snapshot(size.w);
      const view = viewport(projection.canvas, snapshot.cameraX ?? 480,journey.started);
      viewState.current = view;
      journey.presentation={time,reducedMotion:motion.matches,top:view.y,bottom:view.y+view.h};
      const state = { ...snapshot,...journey.presentation, dt, viewWidth: view.w,
        circles: circlesAt(view.center), renderer:projection.mode };
      stage.paint(state, view);
      audio.update(state);
      // Only the WebGPU stage reads depth, so only it asks for the depth maps.
      projection.draw(view, state, scenery.pair(view.x, view.w, state.kitchenExtinguished, projection.mode === "WebGPU"));
      ui.display(state, view, projection.canvas);
    }
    id = requestAnimationFrame(draw);
  };
  function resume() {
    cancelAnimationFrame(id);
    clock.reset();
    if (!document.hidden) id = requestAnimationFrame(draw);
  }
  draw(performance.now());
  return {resume,pause:()=>cancelAnimationFrame(id)};
}

export async function openHouse(wasm,winter,{key=journeyKey,prior=readStored(key)}={}) {
  const hint=expectedRoom(prior);
  if(prior?.started)approachWicket(hint);
  const paint=hint===56 && winter?winter:decodePlate(platePath(hint)).catch(()=>null);
  const stage=await createStage(wasm);
  const audio = createMusic();
  const save = () => write(key, journey.save());
  const size=projectionSize(ui.projection.getBoundingClientRect(),prior?.started===true);
  const journey = createJourney(wasm, prior, (e) => {
    if (e.type === "save") save();
    else if (e.type === "line") ui.line(e.text);
    else audio.effect(e);
  },size.viewWidth);
  Object.defineProperty(window,"ninthBellPlaytest",{value:()=>journey.playtest(),configurable:true});
  const opening = journey.scene;
  const foreseen=opening===hint?await paint:null;
  const plate=foreseen??await decodePlate(platePath(opening));
  const [projection]=await Promise.all([
    houseProjection(ui.projection,withColdHearth(plate,journey.kitchenExtinguished),stage),dressWicketFor(opening),
  ]);
  const scenery = sceneryLibrary(plate, wasm.scene_count(),opening);
  const viewState = { current: viewport(projection.canvas) };
  const getView = () => ({ canvas: projection.canvas, view: viewState.current });
  const cancel = connectHands(ui, journey, audio, getView);
  connectKeys(ui, journey, audio);
  const loop = frames(journey, stage, projection, scenery, viewState, audio);
  document.querySelector(".winter-print")?.remove();
  document.addEventListener("visibilitychange", () => {
    journey.setVisibility(!document.hidden);
    if (document.hidden) { cancel(); save(); }
    audio.visibility();
    loop.resume();
  });
  window.addEventListener("pagehide",event=>{
    loop.pause();cancel();save();
    if(event.persisted)audio.silence();
    else {audio.close();projection.dispose();}
  });
  window.addEventListener("pageshow",event=>{if(event.persisted){audio.visibility();loop.resume();}});
  ui.ready(journey.started);
  ui.loading("");
}
