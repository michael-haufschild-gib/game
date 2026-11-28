# How the stage is drawn

The game describes each frame in plain data. The WebGPU renderer in [engine/](../../web/app/engine/) draws that description and knows nothing about rooms, circles or puzzles. Apparatus that changes how the theatre is lit plugs in as a stage effect, so no room has to edit the engine. The Canvas 2D projector draws the same stage when WebGPU is missing or the device is lost.

## One frame

1. [The stage clock](../../web/app/engine/core/clock.js) decides whether this display refresh paints, and how much simulated time the journey advances.
2. [The frame description](../../web/app/game/compose/stage-frame.js) turns the game state into plain data:
   - the view, and the lights in view with their apertures
   - the terrain spans, the water heights and the dry passages
   - the circle's grade, plus the haze of whatever air the rooms in view hold
   - the plumes that stir the warm air
   - the near fly pieces and the damaged regions of the painted planes
3. [The renderer](../../web/app/engine/renderer.js) packs that frame into two uniform blocks, World and Look, then encodes these passes:

| Pass | Output | What it does |
| --- | --- | --- |
| [Smoke](../../web/app/engine/passes/smoke.js) | 96 × 54 field | A stable-fluid solve of warm air: heat from the plumes, stirred by the moving cards. Only a fire that vents through a flue or hood carries soot; a wick, lamp or lantern burns clean and only warms and lifts the air. |
| [Card coverage](../../web/app/engine/shaders/passes/occluder.wgsl) | half-size mip chain | Where cards block light, for shafts and soft shadows. |
| [Lit stage](../../web/app/engine/shaders/stage/stage-pass.wgsl) | half-float radiance | Backcloths, cards and performers lit by every lamp, with cast shadows, relief and paper. |
| [Water](../../web/app/engine/shaders/passes/water.wgsl) | half-float radiance | Reflection, refraction and murk on the live height field. Skipped when no water is in view. |
| [Lit air](../../web/app/engine/shaders/passes/atmosphere.wgsl) | two reduced-size layers | The haze (light it receives, and its density) and the local media: soot over vented fires and condensed breath, each with its own albedo, lit by the same house light as the cards around it plus the lamps. |
| [Aerial perspective](../../web/app/engine/shaders/passes/aerial.wgsl) | half-float radiance | Haze thickens with each surface's distance from the backcloth's depth map. Local media hang in front; close fly pieces hang in front of everything. |
| [Bloom](../../web/app/engine/passes/bloom.js) and [output](../../web/app/engine/passes/output.js) | the canvas | Highlights bloom. The circle's grade, a soft shoulder above paper white, vignette and grain. |

## Look and air

- **Paint shows as painted.** A backcloth or card under the house's plain light reaches the screen with the colour it was painted. Decoding a painting and encoding the display are exact inverses, and the output pass changes nothing below paper white. Light above paper white (lamps, fire, sun) rolls off smoothly on each channel instead of clipping, so a hot orange highlight passes through yellow toward white, as on film. Mood, depth and warmth come from the paintings and the lighting, not from a colour grade over them.
- **The circle's grade** lives in [moods.js](../../web/app/scenery/atmosphere/moods.js): a gentle contrast and saturation (the identity at 1), the colour any air takes on, and the look of its water. Across a join between circles the grade blends with the camera ([circles.js](../../web/app/game/compose/circles.js)).
- **Air is a room's own declaration** in [room-air.js](../../web/app/scenery/atmosphere/room-air.js). A room with no entry adds no haze and no airborne matter, and keeps only the atmosphere painted into its plate. A declared kind (rain, ash, dust, frost) gives both the falling matter (see [airborne sources](../../web/app/effects/airborne/sources.js)) and the matching haze. Window and lamp shafts show only where there is haze for them to light.
- **Sources with a visible cause** need no declaration: cinders over a working flame, the smoke it heats, the chapel's smoke, cold breath at a living mouth.

## Stage effects

An effect is one descriptor next to the apparatus it belongs to: `{ id, fields, shaders, hooks, pack(buffer, block, frame) }`. See, for example, [the chapel air](../../web/app/circles/06-heresy/chapel-air/stage-effect.js) or [the hearth](../../web/app/effects/hearth/stage-effect.js).

- `fields` appends named vec4 fields to the World block. `pack` writes them each frame, looking offsets up with `block.offset(name)`, never with fixed numbers.
- `shaders` lists the effect's WGSL by key: its path under `web/app` without the extension.
- `hooks` names the WGSL function that implements each hook it fills. [hooks.js](../../web/app/engine/stage/hooks.js) lists every hook and how several effects combine (fold in order, sum, product, first answer). Every hook has an identity default, so a stage with no effects renders correctly.
- Register the effect in [stage-effects.js](../../web/app/game/compose/stage-effects.js).

If the effect needs data from the game state, read it from `frame.state` or `frame.rooms` inside `pack`, or add a field to the frame description. Do not give the engine a reference to a room.

## Quality and pacing

- [The resolution governor](../../web/app/engine/core/governor.js) lowers the render scale in steps when frames run late, and raises it again after a long run on time.
- `qualityFor` sets how much the air and the shafts may cost at each scale, and spends less on phones.
- The stage clock caps painting at 165 Hz on desktop and 90 Hz on touch screens. A display faster than that paints every second or third refresh, so motion stays even.

## Backcloth depth

A backcloth carries its distance in alpha: 1 at the stage lip, 0 for the farthest painted distance. [plates.js](../../web/app/engine/stage/plates.js) composes each painting and its depth map once into one mipmapped texture ([plate.wgsl](../../web/app/engine/shaders/post/plate.wgsl)). A plate composed without a map gets `registeredDepth`, the depth implied by its registered floor line. Only the aerial pass reads the distance: the haze's optical depth grows with `1 - depth`, and cards stand at a fixed near distance. The lit-air pass sets the haze's density by height alone. A room that declares no air in [room-air.js](../../web/app/scenery/atmosphere/room-air.js) has no haze, so its map changes nothing on screen.

How a map reaches the GPU:

1. [decodePlate](../../web/app/scenery/plates/places.js) fetches a painting's bytes and starts decoding them. While the decoder works it takes the bytes' FNV-1a fingerprint and notes the key, stage and fingerprint against the decoded plate.
2. Each frame [main.js](../../web/app/boot/main.js) asks `sceneryLibrary(…).pair(left, width, cold, measured)` for the setting. It returns the two plates in view, `depths` with one entry per plate, and `upcoming`: the plate beyond the nearer crossing, with its depth, which the renderer composes ahead. `measured` is true only for the WebGPU stage, so the Canvas projector never fetches a map.
3. [depthLibrary](../../web/app/scenery/plates/depth.js) loads a plate's map the first time it is asked for. It loads only when [depth-sources.js](../../web/app/scenery/plates/depth-sources.js) records that plate's fingerprint for the key. The map is decoded at its stored half resolution and registered with the plate's own marks, as the painting was. The entry is null until the map arrives. It stays null when the map is missing or stale, or when it fails to load or decode. The renderer then uses the floor line. The painting is never held back for its map. When the map arrives, the renderer composes the plate again with it.
4. The extinguished hearth is a copy of the same painting, so it keeps that painting's depth.

A repainted plate keeps working. Its new bytes no longer match the recorded fingerprint, so it takes the floor-line depth until its map is regenerated (see [tooling](../tooling.md)). A misaligned map is never shown.

## Checking a change

- Unit tests cover the uniform layout, the hook dispatchers, the clock and the governor.
- Browser probes render real frames offscreen through [offscreen.js](../../web/app/engine/testing/offscreen.js) with `clearLook` (no haze, shafts, bloom, vignette or grain), so they measure what the stage passes produce. They read back the displayed image, or an internal target such as `"lit"` or `"veil"` as linear floats. Run one case at a time: `node --max-old-space-size=512 tests/browser/run-stage.mjs stage`.
- A changed light calls for observing actual pixels while the light or its blocker moves, as [AGENTS.md](../../AGENTS.md) asks.
- `node --max-old-space-size=512 tests/browser/run-stage.mjs backdepth` checks backcloth depth end to end ([depth-probe.mjs](../../tests/browser/depth-probe.mjs)). It finds a room with air whose painting still matches its map. It renders that room through the WebGPU stage with the map, with the floor line, with every plate at the lip and with every plate at the far distance. Then it checks that the haze follows the map's distance, far scenery hazier than near. It also checks that a map made from another painting is never fetched and leaves the floor-line picture unchanged, and that the running game asks for its opening plate's map.
