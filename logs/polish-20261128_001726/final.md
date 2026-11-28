# Playable handoff · 28 November 2026

Open **Play The Ninth Bell.command** in Finder. Choose the main journey for the opening bell, or enter one of the nine circles from its own checkpoint. The terminal alternative is `make serve`. The static game is packaged in `web/`. [Player instructions](../../README.md) · [Fresh-agent guide](../../docs/game-guide.md)

## This build

The route now connects 63 physical findings and a walkable public square. Mara can walk back through a solved crossing, return to witnesses, and carry earlier decisions into the public reading. Her hands take loads, operate mechanisms and handle evidence. The circling work of the residents, the whereabouts of clothing, food, paper and lights, and who can actually see or hear something give the player reasons to return. The story and stage books set out the flood, the nine circles and the ending. [Manuscript](../../docs/design/story.md) · [Puzzle book](../../docs/design/puzzles.md) · [Art direction](../../docs/design/art-direction.md)

Rust owns the moving bodies, physical machinery, regional water surfaces and consequences the player can earn. The browser positions jointed figures, paints the layers, collects practical lights and projects local shadow, relief, water and atmosphere with WebGPU. Canvas keeps the game playable after device loss. Recorded score and contact sounds play through Web Audio. The future-agent documentation traces a physical action across this boundary. [Runtime](../../docs/engineering/architecture.md) · [Puzzle direction](../../docs/design/puzzle-direction.md)

The handoff fixed the opening portrait framing, a signed sheet that could be drawn apart from its touch surface at one ending desk, and an unbound timber texture in an adjoining bay that could prevent Fraud from opening. Taps now address the sheet at the chosen clerk. Opening any of the nine sampler links gives the player the first unsolved machine of that circle. Its save survives refresh independently of the main route. [Opening](../../web/app/boot/main.js) · [Clerk and sheet](../../web/app/circles/09-treachery/signing/stage.js) · [Timber](../../web/app/circles/07-violence/boardends/paint.js) · [Circle entry](../../web/app/boot/arrival-state.js)

## Verification on this Mac

| Question | Result |
| --- | --- |
| Can the route reach the ending and reopen? | All 36 checks in the continuous real-Wasm rehearsal passed. It guided Mara through all 63 findings, six named return visits and the four final handoffs. Ada's reading and witnesses survived opening a fresh instance. |
| Can someone inspect later circles without risking the original save? | The Chrome sampler check started a main journey, visited all nine real links, verified each first unsolved station, progressed in Greed, reloaded and returned to the original position in Limbo. |
| Do the theatrical images survive the production projector? | Chrome rendered all 64 locations through WebGPU. Moving a blocker changed the measured wall light from 208.24 to 174.28 in one orientation. Reversing the light moved the cast shadow. A surface disturbance changed the reflected region by 42.60 and the dry patch by zero. |
| Can a phone-sized visitor play the opening? | Chrome at 390 × 844 rang the bell, guided Mara over the broken deck and attached the ballast. Landscape reload preserved the apparatus and mute. Sound produced a measurable signal. Destroying the active GPU device preserved play on Canvas. |
| Do the recently changed mechanisms retain physical consequences? | 22 focused Rust tests passed across Chapel air, the supper shift, Breadline and the hand trapped in the ice. Release Wasm built successfully. Targeted JS lint and source limits passed for the handoff changes. |

[Captured opening after rotation](evidence/landscape-restored.jpg) · [First 16 stages](evidence/stages-1-16.webp) · [17–32](evidence/stages-17-32.webp) · [33–48](evidence/stages-33-48.webp) · [49–64](evidence/stages-49-64.webp) · [Commands](../../docs/tooling.md)

## Where to resume

The 72-hour production run paused at the user's request. A fresh human first play through all nine circles is still needed to establish the nine-hour target, the legibility of the later puzzles and how much of the story a visitor discovers unaided. An unbriefed agent reached Breadline in about 4h37m over seven visits on earlier builds. The checkout includes its observations. Physical handset input and sustained performance on actual handset GPUs also remain unverified. Validation for this handoff used focused checks. [Attended play record](third-player.md) · [Pacing](../../docs/design/pacing-dramaturgy.md) · [Detailed work history](session.md)

Seven further focused checks passed for the Wicket choices, printed signatures, evidence custody and older saves. The macOS launcher served the selector and the packaged Wasm, accepted a cancelled download and shut down with Control-C. Test browsers, preview servers and temporary build output from this run were closed or removed.
