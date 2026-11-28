import { performerDamage } from "../../engine/performers.js";
import { heatPlume } from "../../effects/hearth/emission.js";
import { lightsInView } from "../../lighting/incident.js";
import { nearbyPieces } from "../../scenery/fittings/flypieces.js";
import { moodBetween, withAir } from "../../scenery/atmosphere/moods.js";
import { hazeInView } from "../../scenery/atmosphere/room-air.js";
import { wetStage } from "../../scenery/plates/places.js";
import { dryInFrame } from "../../scenery/terrain/dry-passage.js";
import { circlesAt } from "./circles.js";

const rows = new Float32Array(128 * 24);

function surfaceRows(state) {
  if (state.surfaceField) return state.surfaceField;
  for (let row = 0; row < 24; row++) rows.set(state.surface, row * 128);
  return rows;
}

// Rising heat above each working flame: [x, y, reach, heat].
// Warm air rising from every flame: x, y, soot, heat. A vented fire (a
// firebox breathing through its throat) carries soot; a wick, lamp or lantern
// burns clean, so it stirs the air without clouding it.
export function heatPlumes(sources) {
  const list = [];
  for (const source of sources) {
    const [x, y, heat] = heatPlume(source);
    if (heat > 0) list.push([x, y, source.vent ? 1 : 0, heat]);
  }
  return list;
}

const actorIn = (state, view) =>
  [(state.actorWorldX ?? view.center) - view.center + 480, (state.floorY ?? 423) - 48, state.locomotion?.vx ?? 0];

// The plain description of one frame that the WebGPU stage packs. Everything
// that knows about rooms, circles and fittings is resolved here.
export function stageFrames(stage) {
  return (view, state, setting, { quality, seed }) => {
    const base = view.center - 480;
    const rooms = state.locations ?? [state];
    const sources = lightsInView(state, base);
    const { near, far, share } = circlesAt(view.center);
    const mood = withAir(moodBetween(near, far, share), hazeInView(rooms, { x: base + 480 - view.w / 2, w: view.w }));
    return {
      view, base, rooms, state, sources, mood, quality, seed, setting,
      terrain: rooms.flatMap((room) => room.terrain ?? []),
      localView: { x: 480 - view.w / 2, w: view.w },
      time: state.reducedMotion ? 0 : state.time ?? 0, dt: state.dt ?? 0, reducedMotion: Boolean(state.reducedMotion),
      waterline: 465 - (state.water ?? 0) * 2, plateIndex: setting.index, surfaceOrigin: state.surfaceOrigin ?? 0,
      wet: [Number(wetStage(setting.index)), Number(wetStage(setting.index + 1))],
      daylight: setting.daylight ?? [0, 0], dry: dryInFrame(base), pieces: nearbyPieces(view.center),
      river: [base - (state.riverOrigin ?? 0), Number(Boolean(state.riverField)), Number(Boolean(state.hasUpstage)), Number(Boolean(state.hasRecess))],
      heights: { surface: surfaceRows(state), river: state.riverField ?? null },
      air: { plumes: heatPlumes(sources), wind: 1.8 + (state.flow ?? 0) * 8, actor: actorIn(state, view) },
      damage: { plane: undefined, people: performerDamage(stage.people) },
    };
  };
}
