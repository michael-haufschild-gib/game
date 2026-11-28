# The Ninth Bell, refined

This folder holds the direction for the rebuild of *The Ninth Bell*: what the game is for, the story it tells over a little more than ten hours, the 118 stages it is played in, the mechanics and puzzles they use, and the engine work underneath. It was written on 28 November 2026 from the current build, two unbriefed playtest sessions, a research sweep and the owner's notes.

**This is a text concept.** It describes the finished game so that it can be argued over and settled before anything is built. No assets have been made for it. The implementation plan follows once the owner agrees the concept.

| Read | For |
| --- | --- |
| This page | What is wrong now, what to keep, the vision, the pillars, the shape of the journey, the first ten minutes, decisions for the owner |
| [Story](story.md) | Whose story this is, what the player should feel, the night minute by minute, the house below and who is in it, the cast, the nine acts, the ending, tone |
| [Stages](stages/README.md) | The 118 stages, one act per file: what Mara wants, what is in her way and why, what the player does, the plausible mistake, what it gives, the life in the scene and the art it reuses |
| [Mechanics](mechanics.md) | Controls, the six physical systems, the night and its figures, the Roll, hints, how the story is presented (surtitles, reading, memories, silences, costume), undo, feedback, camera, accessibility |
| [Puzzles](puzzles.md) | How a puzzle is made, the acts that rhyme, the eighteen lines of the Roll with their evidence, and where every existing plate, puppet, prop and crowd goes |
| [Engine](engine.md) | Physics, game engine, graphics, audio and platform for a browser game held to a Steam quality bar |

**Which document wins.** This folder is the direction for the game. The rebuild replaces the current build in place: there is one game, one codebase and one save, and nothing old is kept alongside the new. [docs/design](../design/story.md) describes the build being replaced; its notes are mined for material and then rewritten or deleted as each part is rebuilt. [docs/mechanics](../mechanics/README.md) is earlier redesign research. Its testing protocol and research notes still apply; where its station list or ten mechanics differ from this folder, this folder supersedes them.

## The game in one paragraph

Mara worked the fly rail of a city theatre. On the night the river flooded, the theatre sheltered the low streets. When the water came into the auditorium the poorest seats, the lower gallery, were to cross the stage to the boats, and nine strokes of the service bell would mean the gallery was clear. The bell rang nine and Mara brought the iron curtain down. A year later the city reads its list of the rescued in the square every month and turns past the lower gallery's page. Mara's sister Lucia, the theatre's copyist, is not on any list. Mara finds a card in Lucia's shoe that says *the other side* and goes down into the drowned house to prove that Lucia crossed. In nine acts she works the theatre's own machinery, lights the figures of that night where they still repeat their last minutes, gives the dead what they were waiting for, and puts the names back on the page. Every act takes a hope from her. At the bottom she learns that *the other side* meant the other side of Lucia's writing board: Lucia stayed to take the names. Mara prints them, signs the one word she can write, and walks out into the square, where no one turns to look at her.

## Where the current build stands

Evidence comes from the source tree, the playtest logs and the review recorded in this session. Two unbriefed **AI agents** played on a 390 × 844 touch emulator ([third-player.md:3](../../logs/polish-20261128_001726/third-player.md), [second-player.md](../../logs/polish-20261128_001726/second-player.md)). No human first play and no physical handset run exist yet ([game-guide.md:44](../game-guide.md)). Treat every timing below as a signal, not a measurement.

| Area | What the evidence shows |
| --- | --- |
| Feedback | One caption line carries all feedback ([journey.js:93-99](../../web/app/game/journey/journey.js)). Generic fallbacks such as "Its edges catch the working light." ([machine.js:141](../../web/app/game/journey/machine.js)) and "X set down." ([observations.js:82](../../web/app/game/journey/observations.js)) answer different states with the same words. A stale caption cost the agent about six minutes ([third-player.md:29](../../logs/polish-20261128_001726/third-player.md)). Recomputed from the log, stations with honest feedback ran at about 0.5× their budget and stations with broken feedback at about 2.7×. The overrun was search, not thought. |
| Station architecture | Each station is a hand-written machine with literal coordinates and tolerances, for example HOME (325, 408) and CRADLE_X 491 at [bell.rs:5-6](../../src/circles/limbo/bell.rs), the 34-unit hook at [bell.rs:142](../../src/circles/limbo/bell.rs), and the ±8 window at [seat.rs:6-7](../../src/circles/limbo/seat.rs). 56 of 63 stations share the transactional `Work`/`Machine` layer ([machine.rs](../../src/core/machine.rs)); the others are Limbo's. Rooms cannot change without code changes, and the owner expects them to keep changing. |
| Simulation | There is no general rigid-body, rope or joint solver. There are good reduced models: two-basin hydraulics ([hydraulics.rs](../../src/physics/hydraulics.rs)), a 128 × 24 shallow-water canal ([surface](../../src/physics/surface/mod.rs)), Verlet cloth ([drapery](../../src/physics/drapery/solver.rs)), floats and swimmer buoyancy, and nine body modes for Mara ([actor](../../src/physics/traverse/actor/mod.rs)). Terrain is a 1D span profile; the median room keeps 74% of its width on the deck at y = 423. 17 of 64 rooms have floors that machines move. |
| Readability | Apparatus is drawn with a median 1.5-unit stroke. Portrait shows 375 of 960 units, about one CSS pixel per unit ([viewport.js](../../web/app/engine/viewport.js), [art-direction.md](../design/art-direction.md)). The plates paint brass, rope and props that outrank the real apparatus. Nothing distinguishes what can be touched. |
| Control | Touch walks Mara somewhere, then she acts through fixed phases of about one second (reach 0.34 s, grasp 0.18 s, set-down 0.26 s, withdraw 0.25 s in [action.js](../../web/app/game/input/action.js)). Outcomes commit on release. The agent reported seconds of latency ([third-player.md:119](../../logs/polish-20261128_001726/third-player.md)). |
| Progress | Solving a room moves an invisible frontier past one of five generic barrier lines. Several side stages hold the route without saying so. |
| Story | The manuscript is strong ([story.md](../design/story.md)). The cast has about 36 named people and about 30 more roles, and the documents disagree on who is alive, who said "I'm coming up", who asked for "clear", and fire versus flood. The premise is barely set up in play: the agent had to guess Lucia was Mara's sister ([third-player.md:55](../../logs/polish-20261128_001726/third-player.md)). |
| Rendering | Canvas 2D paints every moving piece on the CPU each frame. WebGPU relights that one texture: 16 strongest lamps in view, fixed-plane alpha shadows, a smoke solve, a water pass, bloom and output ([renderer.md](../engineering/renderer.md), [world.js](../../web/app/engine/stage/world.js)). Per-piece depth, materials and grip highlights are impossible on a flattened texture. |
| Audio | 161 generated MP3s, per-circle early reflections, speaking-tube buses, a modal resonator, wordless generated voices, and a deliberate 3.2 kHz house filter that the cue trims were measured through ([mixer.js](../../web/app/audio/mixer.js), [orchestra.js](../../web/app/audio/orchestra.js)). No late reverb, no layered score, no intelligible speech. |

What worked whenever it appeared: a caption built from the actual state gave the first clear move within half a minute; a rope that stayed visibly threaded and a pot that visibly lifted; physical wear as testimony (Bice's shin in the dent of her pail); small kindnesses between residents. Rosina keeping Toma's warm egg was "the moment I most wanted to tell another player about" ([third-player.md:92](../../logs/polish-20261128_001726/third-player.md)). Lucia asking "Two r's?" after the bell was more affecting than any mechanism ([third-player.md:97](../../logs/polish-20261128_001726/third-player.md)).

## What to keep

The rebuild replaces the puzzles and the station machinery. It keeps the imagery and the building blocks that are good, and expands them.

- **The painted plates.** All 63 station plates, the nine circle plates, the square and the kitchen are reused as drops, wings and backcloths in the new stages. Each one has a place ([puzzles.md](puzzles.md#the-current-stations-and-their-plates)).
- **The cast.** The jointed puppet sheets (Mara, Silvio, Bice and the cutout sheets of the chorus, household, workshop and backcourt), their costume pieces, and the crowd sheets of the night are recast as the people of the new story ([puzzles.md](puzzles.md#the-cast-props-and-crowds)).
- **The props and the scenery kit.** Lucia's shoes and kerchief, the register, Neri's bowls, the steelyard pans, the trunks, the sheaves, ballast, beams and gutters, the scarred iron curtain and the plaster hands; the fittings, practicals and upstage pieces under `web/app/scenery/`.
- **The story's best material.** The premise; Silvio as a guide who is himself to blame; Ada's towel with nine knots; Neri's spoon faces; the girl's paper orchestra; Mara's three gouges and crooked thumb; Rosina keeping Toma's egg warm; "Two r's?"; the kitchen in the ice and the choice of when to give up its light.
- **The engine's good parts.** Rust as the single authority for every gameplay quantity, including light at gameplay receivers ([technology.md](../design/technology.md)); the fixed 1/120 s step; the reduced water, cloth and float models; the GPU relighting, smoke and water passes, bloom and output; the pixel probes and the depth-map pipeline; the resonator and the acoustic buses ([engine.md](engine.md#what-is-kept-rewritten-and-deleted)).
- **The test rule.** A puzzle is checked by a plausible mistake, its recovery and the earned state on reload (AGENTS.md), with the comprehension protocol in [docs/mechanics](../mechanics/README.md).

Code that does not serve the new design is replaced in place. Nothing is kept behind a switch or preserved as an older version.

## Vision

The world is a stage, and nobody chose their part. Mara is thrown into hers on the night of the flood: she pulls a brake because the cue came and the stage manager shouted, and for a year she has lived inside what that did. The player plays her part before they understand it, in the first three minutes, and spends the rest of the game finding out what it was.

The game is close to a visual novel told through a side-scrolling physics puzzle game. Its puzzles are the theatre's own machinery, worked by hand, and every one is there because the story put it there. It is a journey down through one drowned house, in stages, toward the one person Mara wants back, and every stage costs her a little of the hope that she will find her.

In 2026 a player should come away saying: *I hoped all the way down, and I knew before she did.* They should remember three images: the house lights coming up on the drowned audience, every head turning toward the iron; Mara lowering the iron again herself, slowly, with no one coming through; and a working lamp left burning on an empty stage.

## Six pillars

| Pillar | What it means | What it rules out |
| --- | --- | --- |
| **1. The stage is the machine** | Every puzzle is real machinery of a 1790s theatre and its building, used for what it was built to do: lines and sandbags, pin rails, traps, the windlass that changes a scene in view, wind, thunder and rain machines, oil lamps and reflectors, speaking tubes, the iron curtain. The signature verb is **change the scene**: take the paint away and see what it was hiding. | Abstract puzzle boxes, sliders that glow, machines whose working is hidden, machinery from later centuries. |
| **2. Every obstacle belongs to the story** | Nothing is locked for a puzzle's sake. The flood, the machinery as that night left it, the city's paperwork or Mara's own limits put each obstacle there, and Mara wants what is past it before the player is asked to act ([stages/README.md](stages/README.md#the-rules-every-stage-keeps)). | "There is an obstacle, solve a puzzle." Keys, switches, arbitrary locks. |
| **3. Hands on the line** | One embodied feel carries the game: Mara hauls, eases, holds and makes fast a line under real tension, and uses her own weight as a counterweight. The player's finger moves with the rope. | Platforming challenges, stamina meters, breath timers, death, release-only gestures. |
| **4. What the light touches can be read** | The night's figures stand in grey card until Mara's light finds them; then they ink in and play their few seconds again. Lucia is always just beyond the light: a voice, a hand, a shoe. Only in memory is she seen whole. | A flashlight sweep for collectibles; gameplay decided by GPU effects. |
| **5. The Roll is an honest record** | Lucia's page is the player's deduction ledger: eighteen lines, a name and a fate each. "Name unknown" is a correct answer, and claiming more than the evidence shows is wrong, because over-claiming was the city's sin. The Roll never blocks travel. | Quiz gates, celebratory jingles over the dead. |
| **6. Hope, and what is left when it goes** | Each act gives Mara a reason to believe Lucia is alive and takes it away. The warmth along the way (an egg kept warm, a second supper, a ferryman brought in) is real and does not last. At the end she is alone, and the game lets her be. | Twists for their own sake, a rescue, a reunion, a consolation scene. |

## The shape of the journey

118 stages: an opening of six, nine acts of twelve, and an epilogue of four. A slow player takes about five minutes a stage, so the journey runs a little over ten hours; a quick player will take less. Each act is one department of the house, a little lower than the last, and its last stage is the scene change that takes Mara down. The stage-by-stage index is in [stages/README.md](stages/README.md#index).

| Act | Department | Hope | Turn | About |
| --- | --- | --- | --- | --- |
| Opening | The fly rail on the night; the square a year later | — | Mara lowers the iron; a year later she goes in behind the paint | 30 min |
| 1 · The uncounted row | The stalls and the lower gallery | Lucia is down here | "I'm coming up!" in Lucia's voice | 65 min |
| 2 · The voice in the boxes | The boxes and the speaking tubes | The voice is Lucia's | It was the caller, then a parrot | 65 min |
| 3 · The second supper | The kitchens | Lucia was looked after here | "Soup's done." Neri leaves; the kitchen goes cold | 65 min |
| 4 · The price of a place | The countinghouse and box office | Someone else is to blame | Mara's own gouged weight in the pan | 65 min |
| 5 · The far bank | The under-stage tank and the river door | Lucia went to the boats | Her name is not on the ferryman's tally | 65 min |
| 6 · The prompter's box | The lamp room and prompt box | It was not Mara's fault | Silvio rang early, and will not say whether Lucia crossed | 65 min |
| 7 · The iron | The stage of that night | To undo it | She lowers the iron again, slowly, and no one comes through | 60 min |
| 8 · The other side | The print shop and the archive | The card said she crossed | Mara reads Lucia's sentence herself | 70 min |
| 9 · The kitchen in the ice | The frozen scene dock | To keep her | She takes the light from the kitchen to print the names | 65 min |
| Epilogue · The strike | Back up through the empty house; the square | — | *Exit Mara.* | 20 min |

## The first ten minutes

| Time | Stage | What happens | Teaches |
| --- | --- | --- | --- |
| 0:00–0:10 | — | The printed poster with the bell rope paints before the engine loads, as the foyer already does ([foyer.js](../../web/app/boot/foyer.js)). Pulling the rope starts the house. | One touch |
| 0:10–2:30 | P.1 | The flood night, the storm scene of *Alcyone* running. Orsini calls Mara's cues: get the painted cloths up out of the water's reach. Through a gap between cloths, far below, the lower gallery files toward the stage. | Take a line, haul, make fast |
| 2:30–5:00 | P.2 | Orsini sends up the order: the weights for the boat. Mara lowers the iron's counterweights to Bice in a basket, her own gouged weight among them. Beneath, the crossing: a girl folding paper, a man singing, a soldier with a blanket. | The counterweight |
| 5:00–6:30 | P.3 | The service bell: one, two, three… "On nine, the iron." The player releases the brake; if they wait, Mara's hand does it. The iron falls too fast. "Stand back!" Black. The title. | The brake |
| 6:30–9:00 | O.1 | A year later. The clerk reads the rescued in the square and turns past the lower gallery's page. Ada stands with her towel; a girl folds paper birds; an old woman lights a candle on the theatre steps. Mara makes the awning fast by reflex. | Turns against a load |
| 9:00–11:00 | O.2 | Inside the reopened theatre, Lucia's pigeonhole: her work shoes, still stuffed with card, and three words in her hand, *the other side*. Mara decides what they mean. | A block redirects a pull |

O.3 follows: Mara steps off the fly gallery to fly the painted palace out, and finds the city's bricks behind it and a dead prompter who hands her his book.

Funnel targets to measure in playtests (consented, anonymous): rope pulled; first cloth made fast; the brake released or waited out; still playing at minute 10 and minute 30.

## Moments a trailer can show

1. A woman's hand on a brake lever, a flooded proscenium, an iron curtain beginning to fall (P.3, out of context).
2. House lights: a chandelier flown in and lit, and the drowned audience of the lower gallery in grey card, every head turning toward the stage (1.10).
3. A storm scene of wind machine, thunder sheet and rain box falling silent one by one until a woman's voice comes through a speaking tube: "Two r's?" (2.8 to 2.11).
4. A ferryman rowing in circles in a black tank, saying "Full. Full." (5.3).
5. The company of the night taking a bow on the ice to one woman, and walking out through an open door into the dawn (9.10).

## Decisions for the owner

| Decision | Options | Recommendation |
| --- | --- | --- |
| **The concept** | Approve as written; change acts or stages; change the ending | Read [story.md](story.md) and [the stages](stages/README.md) first. The implementation plan is written only after this is settled. |
| **Length** | 118 stages at about five minutes; fewer, longer stages | **118 stages.** The owner set at least nine hours for a slow player. The estimate gives a little over ten, which leaves room for stages that playtest short. |
| **Names** | Keep the placeholders; rename | Every name marked *(proposed)* in [story.md](story.md#cast) and [puzzles.md](puzzles.md#the-roll) is a placeholder. |
| **Generated content** | (a) keep generated plates, cutouts, score and voices with disclosure; (b) human-made hero assets and generated greybox; (c) fully human-made art and audio | **(b) at minimum.** Key art, title frame, trailer frames and hero characters (Mara, Lucia, Silvio, Ada, the girl), the proscenium and the iron are made by people. Generated plates serve as greybox until replaced by a scenic painter's drops in each act that passes its playtest gate. Disclose any generated content that ships, as Steam requires ([PC Gamer](https://www.pcgamer.com/software/ai/steam-updates-ai-disclosure-form-to-specify-that-its-focused-on-ai-generated-content-that-is-consumed-by-players-not-efficiency-tools-used-behind-the-scenes/)). Reported data links AI stigma with about 53% fewer Steam reviews ([PC Gamer](https://www.pcgamer.com/software/ai/data-analyst-finds-ai-stigma-on-steam-can-reduce-the-number-of-reviews-a-game-gets-by-around-53-percent-and-the-reviews-it-does-get-are-more-negative/)). A human composer for the score and human voices for the load-bearing lines. Freeze any investment in re-mastering generated plates until this is decided. |
| **Period** | 1790s; a later 19th-century house; deliberate anachronism | **1790s.** It fits the 18th-century theatre already established ([game-guide.md](../game-guide.md)) and still allows an iron curtain: Drury Lane exhibited one with roof reservoirs on 1 May 1794 ([Safety curtain](https://en.wikipedia.org/wiki/Safety_curtain); [London Stage Database](https://londonstagedatabase.uoregon.edu/event.php?id=48999)). See [story.md](story.md#period-and-place). |
| **WebGPU** | Keep Canvas parity; require WebGPU | **Require WebGPU, after measuring reach** with a consented capability probe on the current build. Visitors without it get a watchable cold open and a list of browsers that work, never a blank refusal. |
| **Human playtests** | Agent passes only; recruited players | Recruit five fresh players for the greybox opening and for Slice A, then three to five per new act with a save at that act's start. Agent runs remain smoke tests. |
| **Offline single-file build** | Keep `Play The Ninth Bell.html`; drop it | **Drop it** when the rebuild starts. Its 68 MB embedded payload conflicts with streaming, compressed textures and the load budget. The game ships as an installable web app that caches each act once reached. |
| **Before deleting** | — | Commit the current tree once before the rebuild deletes the station code, so anything worth mining later can be read from history. This is plain git hygiene, not a kept version, and it is the owner's action. |
| **Sensitivity review** | — | The premise echoes real disasters: an official all-clear that kept people in place, altered statements, a time cut-off on the record. Commission a sensitivity read before blind playtests. |

## Production path

1. **Settle the concept.** The owner reads the story and the stages and marks what changes. Story decisions are settled here, not in production.
2. **Write the implementation plan** for the technical foundation: the simulation core and rig, the content pipeline that lets stages be authored as data, the piece renderer, Mara's controller and puppet, the water, light and matter systems, feedback, the Roll and saves, audio, the platform shell. It ends with the opening and Act 1 in greybox, authored entirely as content.
3. **Slice A at final quality:** the opening and Act 1. It proves control, the rope, light, water, the night's figures, the feedback grammar, the Roll's first lines, surtitles and a memory stage, and the art pipeline with the existing plates. Gate: five fresh players; no stretch over three minutes with an unchanged caption; players can state each stage's rule after solving it; frame budgets met on the reference phones.
4. **Slice B in greybox:** Act 5, to prove the water network and the Roll's cross-referencing.
5. **The acts in order,** each through greybox, playtest, art and audio. New scenery is commissioned only after an act's layout survives its playtest.
6. **Polish and launch:** accessibility, localization of surtitles and captions, performance on the device matrix, store pages, trailer.

Unit costs (hours per stage, per new drop, per puppet) are measured during Slice A and used to size the rest. No schedule is credible before then.

## What gets cut first

When time runs out, cut in this order: radiance-cascade lighting and caustics on desktop; HDR highlights; paper tearing; modal synthesis for contacts; human voice beyond the load-bearing lines; 4K drops (ship at 2.5K). Stages are not cut below the nine-hour floor. Where playtests show two neighbouring stages both run short, they are merged and a new stage is written in their place.

Never cut: direct control on the line; the feedback grammar (live captions, the limit the simulation reports, spike marks, rim-lit grips); the Roll; reliable saves; the opening; the memories; the night's figures as testimony; the ending as written.

## Limits of this proposal

- Nothing in it has been played. Every timing is an estimate. The five-minute stage is the owner's assumption for a slow player and has not been measured.
- Every comprehension claim rests on AI-agent play and on design judgement until humans play the greybox.
- The castings of existing puppets and crowd sheets were judged from the images and from where the current code uses them. They need the owner's eye.
- Phone costs for the new rendering passes are estimates. The only published radiance-cascade timings are desktop: 1.85 ms at 512² on an RTX 3080 Laptop ([arXiv 2505.02041](https://arxiv.org/abs/2505.02041)).
- The share of visitors without WebGPU is unknown until measured. Safari 26 ships it on macOS, iOS and iPadOS ([WebKit](https://webkit.org/blog/17333/webkit-features-in-safari-26-0/)); Firefox ships it on Windows and macOS only, and Chrome on Linux and older Android GPUs is partial ([gpuweb implementation status](https://github.com/gpuweb/gpuweb/wiki/Implementation-Status)).
