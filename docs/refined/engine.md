# Engine

This is the technical design for the rebuilt game. It covers physics, the game engine, graphics, audio and platform for a browser game held to a Steam quality bar. It follows the concept in [story.md](story.md) and [the stages](stages/README.md) and will be revised once the owner settles them; the order in which it is built is left to the implementation plan, which is written after that. Numbers marked *target* are budgets to measure against on real devices, not measurements.

The rebuild happens in place. There is one codebase, one game and one save. The station machines, side stages and the offline single-file build are replaced, not kept alongside. The art is kept: every plate, puppet sheet, prop and crowd sheet under `web/assets/` is reused in the new stages ([puzzles.md](puzzles.md#the-current-stations-and-their-plates)), and the Canvas code that paints them today is replaced by the GPU piece renderer drawing the same images.

**Scale.** 118 stages in an opening, nine acts of twelve and an epilogue, about ten hours for a slow player. Each act is one department of the house and loads as one streamed bundle. Every stage has night figures to light, most have a shade or effigy, seven are memories in one shared kitchen set, and the curtain call in 9.10 puts the whole company of the night on stage at once.

## Principles

1. **Rust decides; the GPU depicts.** Every quantity a puzzle depends on (positions, tensions, levels, light at receivers, temperatures) is computed in Rust at a fixed step. WebGPU draws a snapshot of that state and never feeds back into it ([technology.md](../design/technology.md)).
2. **One world, one clock.** One `world_step` advances every system at 1/120 s in a fixed order. The renderer interpolates with an exported alpha.
3. **Stages are data.** No module of the engine names a stage, act or person. Stages, rooms, rigs, lights, water, figures, lines of dialogue, slips, captions and hints are content. Moments that need sequencing (the iron in P.3 and 7.6, the curtain call) use small named scripts the content refers to.
4. **Deterministic by construction.** Same content and same inputs give the same state natively and in Wasm.
5. **Degrade gracefully.** Content changes constantly (owner memory). A derived asset that is missing or stale falls back; a save entry that no longer resolves is dropped, and the rest loads.
6. **Measure first.** Each new pass or system arrives with a cost on the reference phones.

## Architecture

| Layer | Lives in | Owns | May use |
| --- | --- | --- | --- |
| Content | `content/` (authored JSON) | Rooms, pieces, rigs, water, lights, figures, slips, Roll lines, captions, hints, solution and mistake scripts | — |
| Content tools | `tools/content/` | Schema validation, evidence lint, caption lint, derive manifest, the dev write endpoint | Content |
| Simulation core | `src/sim/` | World, clock, IDs, deterministic math, events, input commands, snapshot | — |
| Systems | `src/rig/`, `src/bodies/`, `src/water/`, `src/light/`, `src/matter/`, `src/air/`, `src/actor/` | The physics | Core |
| Services | `src/roll/`, `src/evidence/`, `src/limits/`, `src/save/`, `src/content/` (loader) | The Roll, evidence capture, the limits ledger, saving, loading content | Systems, core |
| Scripts | `src/scripts/` | Named set-piece sequences | Services, systems, core |
| ABI | `src/abi.rs` | Wasm exports | Everything below |
| Browser | `web/app/`: `boot/`, `game/`, `ui/`, `engine/`, `audio/` | Input, camera director, feedback presentation, the Roll's interface, menus, rendering, sound | The ABI; within the browser, imports point from boot toward engine |

Dependencies point one way, down the table. The current tree breaks its own rule in 79 browser imports and in 44 places where the Rust core names circles ([architecture.md](../engineering/architecture.md)); the rebuild starts clean and `make check-source` gains a layer check so it stays clean.

### The ABI

The current ABI is per-field calls (`prop(id, field)`) plus dozens of station-specific exports ([abi.rs](../../src/abi.rs)). The rebuild replaces it with a few exports and two shared buffers.

| Export | Purpose |
| --- | --- |
| `load(ptr, len)` | Load a room's content (JSON) into the world |
| `input(ptr, len)` | Push a batch of input commands (move, take, work with an amount, make fast, let go, undo, reset) |
| `step(seconds)` | Advance the world with the fixed tick; clamp to 0.1 s |
| `alpha()` | Interpolation fraction for rendering |
| `snapshot()` / `snapshot_len()` | Pointer to the frame snapshot: struct-of-arrays for transforms, piece states, line geometry and tension, water levels, light results, figure activation, Mara's pose |
| `events()` / `events_len()` | Pointer to this frame's events: contacts, ratchet clicks, lines going taut or slack, bell strikes, state changes for captions, evidence captured |
| `save()` / `restore(ptr, len)` | The save record (see below) |

JavaScript reads the buffers through typed-array views and rebuilds the views whenever Wasm memory grows. The snapshot layout is generated from one Rust description, and a JS module is emitted from it at build time, so the two sides cannot drift.

## Physics

### Stepping order

Each 1/120 s tick runs, in this order: input commands → Mara's controller → rig and rigid bodies (one solver) → buoyancy → water network → air and sound → light → matter → figures and evidence → limits ledger → events. The current tree advances four subsystems with four accumulators driven from JavaScript ([abi.rs](../../src/abi.rs), [surface](../../src/physics/surface/mod.rs), [drapery](../../src/physics/drapery/solver.rs)); that disappears.

### Rig solver and rigid bodies

Lines over sheaves are the game's core and need a solver built for them. Rapier provides fixed, prismatic, revolute, rope (maximum distance), spring and pin-slot joints, and no pulley or cable joint ([Rapier joints](https://rapier.rs/docs/user_guides/rust/joints/)). A heavy line modelled as a chain of links stretches or explodes at fly-system mass ratios.

**Design:** one soft-step constraint solver with substeps, in the style Catto describes for Solver2D and Box2D v3 ([Box2D determinism](https://box2d.org/posts/2024/08/determinism/)), written in the crate with no dependencies beyond deterministic math. It solves contacts, joints and lines together:

| Constraint | Model |
| --- | --- |
| **Line** | One row per line: the sum of segment lengths between its attachment points, each weighted by its tackle ratio, cannot exceed the line's free length. Unilateral, so the line can go slack. The free length is the line's reduced coordinate: hauled by Mara's hand, held by a pin, paid out by a drum |
| **Sheave** | A node that redirects the line, with a small friction loss per sheave (about 4–9%) so that very long tackles stop paying off |
| **Tackle** | Mechanical advantage from the topology: 2, 3 or 4 parts at a moving block |
| **Pin, cleat** | The capstan relation: the load side can hold up to the hand-side tension times e^(μφ), with φ = 2π × turns and μ ≈ 0.3. Past it, the line slips with kinetic friction. Turns are an integer state |
| **Brake** | Angular friction on a drum, maximum torque from the lever position |
| **Pawl** | One-way limit on a drum's angle, advanced tooth by tooth; each tooth is an event |
| **Drum and shaft** | Gear constraints between drums of different radii on one shaft: one windlass moves every connected piece |
| **Guide** | Prismatic joints for battens, the iron, wing carriages, traps and wagons |
| **Pivot** | Revolute joints for levers, beams and the countinghouse floor |
| **Contact** | Convex polygons, capsules and circles with friction and restitution; small manifolds; sleeping islands |
| **Mara's weight** | When Mara hangs on a line, her body is a dynamic load on it |

**Spike first.** Before committing, build the hardest case: a 3:1 tackle on a heavy batten, a counterweight cradle at 1:50 mass ratio to a sandbag, Mara hanging as counterweight, a swinging bag on a line, a pin holding with one, two and three turns, and a ratcheted windlass. Accept when it stays stable at 120 Hz with at most four substeps, rope stretch stays under 1%, everything comes to rest, and native and Wasm runs agree. If it fails, the fallback is Rapier2D (enhanced determinism, without SIMD or parallel features) for loose bodies, with the rig as a reduced-coordinate mechanism coupled through forces, and the stability risk recorded.

**Readouts.** Every constraint reports its current state to the limits ledger: slack or taut, which pin is slipping, which pawl holds, which guide is at its stop.

### Water

A **chamber network** replaces the two-basin model ([hydraulics.rs](../../src/physics/hydraulics.rs)) and keeps its conservation rule.

- Chambers have area as a function of height, taken from the room's geometry.
- Connections are orifices, pipes, sluices, gates and weirs at sill heights, with discharge Q = C_d · a · √(2g·|Δh|), C_d ≈ 0.6. Transfers are clamped so levels never overshoot equalization.
- A gate or door is held by the hydrostatic force on it, roughly ρ·g·w·(h₁² − h₂²)/2, against its friction, so it gives at the same point from either side.
- The whole network steps every tick, including rooms off screen, because it is cheap and conservation must hold across rooms.
- **Floats and hulls:** each hull is one convex polygon clipped against the local water line; buoyancy acts at the clipped area's centroid; heave is strongly damped. Trim and freeboard come out directly.
- **Wave machine:** turning rollers impose a travelling surface wave on their chamber, which pushes floats.
- The existing shallow-water strip ([surface](../../src/physics/surface/mod.rs)) stays as the **visual** ripple and reflection layer, excited by discharge and contact events. It never decides anything.

### Light

Gameplay light is computed in Rust ([optics.rs](../../src/circles/heresy/chapel/optics.rs) already does this for one room).

- **Sources** are points or short segments with strength, a hood or reflector cone, and a colour.
- **Visibility** per source is a 2D polygon cast through the room's occluders. Transmitters (paper, gauze, coloured glass, ice) attenuate per colour channel; reflectors (glass at an angle, tin) add a mirrored source.
- **Receivers** are declared in content: night figures, gauzes, readable surfaces, heat targets. Each gets irradiance per frame.
- **Thresholds have hysteresis**: on above one value, off below a lower one.
- **Ratios:** a painted gauze is transparent when back irradiance exceeds front irradiance by its ratio; a reflecting glass shows its hidden side by the same rule.
- **Raking light** is irradiance at grazing angle on a surface flagged as relief.
- **Water** shifts a receiver's apparent position by depth (refraction) where content says so.

The renderer receives the same sources and occluders and draws them. A browser probe checks that when Rust says a receiver changed state as a lamp or blocker moves, the rendered receiver's luminance crosses its threshold too. It measures behaviour, not a stored image.

### Matter

Per-object material states with named causes, no grid: wetness (water contact, drying near warmth), swelling of timber over time when wet, temperature (lamp irradiance through a hood, braziers, ice contact; explicit integration kept inside its stability limit), frozen or thawed, and paste adhesion. Each state has thresholds with hysteresis and emits events when it crosses them.

### Air and sound simulation

- **Drafts** are flows along declared corridors and tubes, driven by the wind machine's crank speed and by open doors. Cloth and paper pieces in a draft feel its force.
- **Speaking tubes** are a graph of mouths, pipe lengths and elbows. A sound event travels with a visible delay; damped mouths and running machines raise a masking level the content can test.
- **The bell** is a pendulum with a clapper. Strikes carry energy; damping states are free, hand, water and ice. Its natural period is a property of the content, which is what makes an early stroke detectable.

### Cloth and paper

The current Verlet cloth ([drapery](../../src/physics/drapery/solver.rs)) grows into substepped position-based cloth for drops, gauzes and hanging paper, coupled one way to drafts and two ways to the line it hangs from. Tearing is cut from the foundation and comes later only if a puzzle needs it.

### Mara

A kinematic character controller over **polygon terrain** (the current 1D span profiles in [terrain.rs](../../src/physics/traverse/terrain.rs) cannot express the house's height): walk, ladders and stairs, take and carry one object, work an apparatus with a bounded force, hang on a line as a load, step off a ledge only onto a line or a lower floor. Actions start in the same tick as the command. Her reach is a radius from her hands; inside it she works without walking.

### Determinism

- Sim code never calls std's transcendental float methods; a Clippy `disallowed-methods` rule routes them to one deterministic math module (the `libm` crate, or a vendored equivalent if the owner keeps the crate dependency-free). Square root is exact in IEEE arithmetic and stays.
- Containers that are iterated are ordered. Every room builds its bodies in the order its content lists them.
- No threads, no relaxed SIMD. Fused multiply-add stays off.
- Determinism tests compare **runs with each other**, never with stored hashes: native against Wasm (the packaged Wasm run under Node), continuous play against save-and-restore at rest, a recorded run against its replay. Stored expected values would fail on every content edit and are forbidden for the same reason golden images are.

## Game engine

### Content

- One JSON file per stage plus shared catalogues (pieces, materials, people, lines, slips, captions). A stage names its room, its entry state and its exit. Every stage, room, entity, line, slip, Roll line and asset has a **stable string ID**. Order in a file is the build order.
- The browser and the native tests load the same JSON. The Rust loader is a small standard-library parser; validation, the lints and the derive manifest run in Node.
- **Lints:** evidence (every Roll name and fate supported by two independent slips or one slip plus an elimination; every slip's author stood where it describes; no certificate alone establishes a fate; reachable confirmation groups exceed ten thousand combinations); captions (two different states never share a caption); planted lines (every line the story requires is spoken somewhere); reachability (every room has a solution script).
- **Solution and mistake scripts.** Each puzzle carries a solution as a list of input commands and a goal predicate, plus at least one plausible-mistake script and its expected limit. Native tests replay whatever the content currently is. Nothing pins layout, counts or coordinates.
- **Named scripts** for set pieces register by name in `src/scripts/` and are referenced from content. They are small and tested on their own.

### Authoring

An in-game overlay, available in development builds only, draws colliders, grips, sheave anchors, line paths, chambers, sills, light sources, occluders and receivers over the room, and shows the limits ledger live. Edits are written back to `content/` through a loopback-only development server (a Node replacement for the Python static server that also accepts writes under `content/`). Reloading content is a button, not a file watcher.

### Services

| Service | Design |
| --- | --- |
| **Limits ledger** | Every constraint, gate, receiver and material reports what currently limits it. For the player's last action, the ledger picks the governing limit |
| **Captions** | Templates keyed by entity and state, filled from state deltas after each settled action: what moved, where it stopped, what holds it. Recomputed when the governing state changes; cleared at room boundaries. One canonical noun per entity |
| **Glance and spike marks** | The glance targets the governing limit; spike marks list every receiver that accepts the held item |
| **Night figures** | Loops are keyframe tracks on the shared puppet rig. Activation comes from the light receiver attached to the figure. A full loop under light emits its evidence slip |
| **Roll** | Lines, slots, slips and confirmation in Rust, so saves and tests see one truth. The rules are in [mechanics.md](mechanics.md#the-roll) |
| **Prompt book** | Tiers per sub-goal from content; sub-goals are predicates over state; the optional nudge reads repeats from the event stream |
| **Undo and reset** | A snapshot of the room's settled state at each committed action; undo restores the last one, reset restores the entry snapshot. Evidence, Roll entries and story flags are outside the snapshot |
| **Camera director** | Per-room framing rules in content; when Mara grips a line, frame hand, load and governing limit; open the peephole when they cannot fit |
| **Surtitles and script log** | Lines are content with a speaker, a hand (typeface) and an optional choice for Mara. The strip is a flown piece on two lines; the log keeps every line heard with its stage. No line advances on a timer while the player's hands are busy |
| **Ambient life** | Per-stage emitters and idle loops from content: drips, dust in beams, moths at a lamp, a cat, rats, eels, gauze in a draft, a shade's small habit. Driven by the simulation where it exists (drips from real leaks, gauze from real drafts), otherwise by seeded loops. Thinned by the quality governor, never removed |
| **Crowds** | Night crowds are instanced puppets from the crowd sheets with per-figure loops and activation; the curtain call drives the whole company through one named script |
| **Memories** | A memory stage swaps to the kitchen set with its own light, palette and sound bed, then returns to the exact state of the stage it left |
| **Costume and marks** | Story flags select pieces on Mara's puppet: cap, apron, gloves, shoes, sleeves, the rope burn. Objects she leaves are placed in their rooms and found again in the epilogue |
| **Telemetry** | Opt-in, anonymous: the funnel events, time between state changes, minutes per stage, hint tiers opened, put-down points. Used for playtests first; minutes per stage test the ten-hour estimate |

### Saves

- **What is saved:** the current act and stage; for each visited room of the current act, the settled state of every entity by stable ID (positions, line free lengths, turns on pins, levels, material states); the Roll; story flags, including what Mara has lost and where she left it; the script log; Mara's position. Never solver internals. Earlier acts need no room state, because the way down is one-way until the epilogue, which loads them in their struck state.
- **When:** after every settled action and on `visibilitychange` and `pagehide`. If something is still moving, the world first settles the room by stepping it quickly to rest without rendering.
- **Where:** IndexedDB, two alternating slots with a checksum and a write counter. A new record is read back and parsed by the Rust loader before it replaces the older slot. `navigator.storage.persist()` is requested at the first stroke of the bell.
- **Changing content:** loading applies every saved entry whose ID still exists in the content and drops the rest. If a room's saved state no longer settles, the room starts fresh and everything else loads.
- **Safari:** script-written storage can be removed after seven days of Safari use without visiting the site; installed Home Screen web apps keep their own counter ([WebKit](https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/)). The game shows save age, offers export and import of a save file from the pause menu, and recommends Home Screen install on iPhone.

## Graphics

### Cut-piece renderer

The decisive change. Today Canvas 2D paints every moving piece on the CPU each frame ([scene.js](../../web/app/game/compose/scene.js), [surfaces.js](../../web/app/engine/stage/surfaces.js), [cutout-surface.js](../../web/app/engine/cutout-surface.js)) and WebGPU relights the flattened result. The rebuild draws every piece on the GPU:

- **Pieces** are instanced quads, or small meshes for cloth and paper, drawn from texture atlases. Per piece: transform from the snapshot, depth, parallax plane, material, thickness, grip mask, night-figure activation and tint.
- **Paper materials:** a cut-edge rim, a contact shadow on whatever the piece rests against, a paper tooth texture locked to the piece's own UVs so it moves with it, translucency for paper and gauze lit from behind, curl on thin sheets.
- **Grips:** only pixels in a piece's grip mask receive the working-light rim, so only the part that accepts a touch catches the light.
- **Painted drops:** the plates become large pieces on their own lines, so flying them is the same code as flying anything. Their painted light is kept; there is no de-lighting. The band of each drop within Mara's reach is value-compressed so cut pieces read against it.
- **Night figures:** the same puppet pieces drawn through a grey card treatment that blends to full colour with activation.
- **Peephole:** a second view of the scene rendered into an oval inset in the proscenium.

### Lighting tiers

| Tier | Where | What |
| --- | --- | --- |
| Base (all devices) | Phones and desktops | Analytic lamps from a light list texture (no 16-light cap and no popping as the camera moves), shadows from the card-coverage mip chain the renderer already builds ([occluder.wgsl](../../web/app/engine/shaders/passes/occluder.wgsl)), per-piece materials, haze from the existing smoke solve |
| High (desktop, later) | Measured desktop GPUs | 2D radiance cascades on the cut-piece plane and practicals for bounce light and soft occlusion, on a world-locked domain with a guard band; never on the painted drops; never gameplay ([arXiv 2505.02041](https://arxiv.org/abs/2505.02041)) |

Gameplay light cues look identical on both tiers because they come from Rust receivers, not from either tier's lighting.

### Water, particles, air

- Water renders from the chamber levels: cut-paper wave rows for surfaces in view, the existing height-field reflection and refraction pass ([water.wgsl](../../web/app/engine/shaders/passes/water.wgsl)) for ripples, and caustics on the high tier only.
- Splashes and jets are ballistic GPU particles and sprite sheets spawned from discharge and impact events. No particle-based fluid simulation.
- The smoke and haze passes stay, fed from the air simulation.

### Post

Bloom and the AgX output stay. Grain and dither move to a blue-noise texture, frozen under reduced motion. An optional HDR highlight mode for wick cores and the bell's highlight comes later, off by default.

### Assets

- **One derive manifest per source image** records each derived artefact (depth, grip masks, compressed textures, atlases), its generator, the source fingerprint and an alignment score. `make derive-status` and `make derive` extend today's depth tooling ([depth-maps.mjs](../../tools/depth-maps.mjs), [depth-sources.js](../../web/app/scenery/plates/depth-sources.js)). Every artefact has a fallback: no depth means floor-line depth; no compressed texture means the WebP or AVIF; no grip mask means the piece's alpha.
- **Textures:** colour in ASTC on phones and BC7 on desktops through KTX2 when the adapter supports it, with AVIF and WebP fallbacks; depth kept as its own texture because compressed formats cannot be render targets. Drop tiers by device pixel width (about 1920, 2880 and 3840 wide).
- **Existing art:** the plates become drops and wings at their current resolution; the puppet, prop and crowd sheets are cut into atlases along their existing joints. Nothing is repainted until the owner decides on generated content.
- **Provenance:** every generated asset records model, prompt and date, following the [decision on generated content](README.md#decisions-for-the-owner).

### WebGPU only

Canvas parity is dropped. The Canvas projector and Canvas light paths ([canvas-stage.js](../../web/app/game/compose/canvas-stage.js), [lighting/canvas.js](../../web/app/lighting/canvas.js), [relighting/canvas.js](../../web/app/lighting/relighting/canvas.js)) are deleted. Before that: a capability probe on the current build measures reach (adapter, feature level, limits, features, pixel ratio), with consent. The minimum is core WebGPU with specific limits; compatibility-mode adapters get the base tier at lower resolution if they meet the limits. Below the minimum, the page plays a recording of the cold open and lists browsers that work. After a device loss the engine recreates the device and every resource from content and the snapshot.

## Audio

| Area | Design |
| --- | --- |
| **Event bus** | Simulation events carry time, position, material pair, impulse and slip speed. Audio maps sim time to the audio clock with output latency and schedules ahead by one frame |
| **Mixer** | Buses for music, voices, effects and clues, each with a slider; priority stealing instead of a fixed voice cap, so clue sounds are never dropped |
| **Output profiles** | Headphones and phone speaker profiles replace the global 3.2 kHz filter ([mixer.js](../../web/app/audio/mixer.js)). Removing it means re-trimming every cue, because today's trims were measured through it ([orchestra.js](../../web/app/audio/orchestra.js)) |
| **Rooms** | One short convolution reverb per department (stalls, boxes, kitchens, countinghouse, tank, lamp room and prompt box, stage and fly loft, print shop, ice, and the dry, close kitchen of the memories), crossfaded at joins; the existing early reflections ([dynamics.js](../../web/app/audio/dynamics.js)) as the phone fallback |
| **Foley** | Sample-based, driven by tension, slip speed and impulse: rope on a pin, rope over a sheave, timber, iron, water. Regenerable from data briefs |
| **The bell** | Recorded strike plus a modal tail damped by the simulation, generalizing the current resonator ([resonator.js](../../web/app/audio/resonator.js)) into an AudioWorklet |
| **Occlusion** | The iron's height drives a band filter and gain between auditorium and stage: down, only knocks come through; a hand's breadth open, words return |
| **Score** | Short cues joined at bar lines by a beat-clocked scheduler, with at most one extra layer; follows records restored, not people saved; silent before VII's decisive action |
| **Voice** | Wordless murmurs with surtitles; a few load-bearing lines recorded by people (see [story.md](story.md#voice)); Ada reads confirmed names, and "present, name unknown" for the rest |
| **Clue captions** | Non-speech clue sounds are captioned with a source glyph and a direction |

## Platform

- **Layout:** portrait is the primary phone layout, and its tall proscenium shows flies above and the cellar below. Landscape is supported; orientation is never locked (iOS Safari cannot lock it: [caniuse](https://caniuse.com/mdn-api_screenorientation_lock)).
- **The Interval** (pause): resume, settings, prompt book, Roll, export and import save, quit to title. Settings: volume per bus, caption size, reduced motion, working-light contrast mode, quality tier, remapping, hold or toggle, haptics.
- **Input:** touch, mouse, keyboard and Gamepad API with on-screen glyphs that follow the active device.
- **Install and load:** a web app manifest and a service worker that caches each act once reached. *Target:* first interaction within 5 s on a mid-range phone over 4G; initial download at most 15 MiB; the next act streams while Mara works the current one. Production hosting serves Brotli; `make serve` does not compress.
- **Audio files:** Opus with an MP3 fallback; voices mono.
- **Heat and battery:** phones capped at 60 Hz; rendering drops to 30 Hz after ten seconds without input while the simulation keeps its step; the governor drops tiers (high lighting, particles, resolution), not only resolution ([governor.js](../../web/app/engine/core/governor.js)). A screen wake lock while Mara is working.

## Budgets

*Targets* to be checked against a baseline measured on the current build before the rebuild starts.

| Budget | Mid-range phone (A15-class iPhone, Adreno 7xx, Mali-G7x) | Desktop |
| --- | --- | --- |
| Frame | 16.6 ms at 60 Hz | 8.3 ms at 120 Hz |
| Simulation per frame | ≤ 3 ms | ≤ 2 ms |
| GPU per frame, base tier | ≤ 10 ms | ≤ 4 ms |
| JavaScript per frame | ≤ 3 ms | ≤ 2 ms |
| Texture memory | ≤ 256 MB | ≤ 1 GB |
| Decoded audio | ≤ 64 MB | ≤ 256 MB |
| Wasm | ≤ 1.5 MB uncompressed (today 0.8 MB) | same |
| Input to visible response | ≤ 1 frame plus display latency | same |

## What is kept, rewritten and deleted

| Kept and adapted | Rewritten | Deleted |
| --- | --- | --- |
| Stage clock, governor, frame capacity ([engine/core](../../web/app/engine/core/clock.js)) | Station ABI, `Station` trait, room table and attach chain ([station.rs](../../src/core/station.rs), [world.rs](../../src/core/world.rs)) | All station machines in `src/circles/` and `src/arcs/` and their tests |
| GPU device, targets, pipelines, mips, shader embedding ([device.js](../../web/app/engine/gpu/device.js)) | Shared work machine and props ([machine.rs](../../src/core/machine.rs)) as the new constraint and entity model | The drawing code, hit shapes and scripts in `web/app/circles/` and `web/app/arcs/`; the images they draw are kept |
| Stage-effect hooks ([hooks.js](../../web/app/engine/stage/hooks.js)) | Terrain spans and actor modes as polygon terrain and the new controller | Side stages and their attach calls |
| Smoke, water, bloom and output passes | Lit-stage pass with light-list texture and per-piece materials ([light.wgsl](../../web/app/engine/shaders/stage/light.wgsl)) | Canvas projector and Canvas lighting |
| Offscreen pixel probes ([offscreen.js](../../web/app/engine/testing/offscreen.js)) | Journey host and save record ([journey.js](../../web/app/game/journey/journey.js), [record.js](../../web/app/game/journey/record.js)) | Offline single-file build ([offline.mjs](../../tools/offline.mjs), [offline-runtime.mjs](../../tools/offline-runtime.mjs)) |
| Viewport transform ([viewport.js](../../web/app/engine/viewport.js)) | Canvas puppet drawing in [cast/company](../../web/app/cast/company) as GPU puppet rigs | Station-indexed playtest sampler |
| Depth pipeline and relighting bakers ([tools/relighting](../../tools/relighting)) | Mixer's house filter as output profiles | |
| Foyer poster and bell rope ([foyer.js](../../web/app/boot/foyer.js)) | Score's one-shot cues as a bar-line scheduler | |
| Resonator, early reflections, acoustic buses ([web/app/audio/acoustics](../../web/app/audio/acoustics)) | | |
| Shallow-water strip (visual only), cloth solver, hydraulics' conservation rule, the staged validation pattern of [checkpoint.rs](../../src/core/checkpoint.rs) | | |
| `check-source`, reference checking, bundler and Wasm packager ([bundle.mjs](../../tools/bundle.mjs), [package-wasm.py](../../tools/package-wasm.py)) | | |
| Every plate, puppet sheet, prop and crowd sheet under `web/assets/`, recast per [puzzles.md](puzzles.md#the-cast-props-and-crowds) | | |
