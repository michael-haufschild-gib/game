# The Ninth Bell

Mara worked the fly rail of a municipal theatre. On the night of the flood she lowered the iron curtain at the ninth stroke. Someone was still on the other side.

A continuous side-scrolling paper theatre for a browser. Guide Mara through nine circles, reconstruct a public record at 63 physical stations, and carry it into the waking square. Her route and the people’s testimony survive a reload in the same browser.

## Play locally

Open [Play The Ninth Bell.html](<Play The Ninth Bell.html>) directly in your browser to play the packaged game from disk. Your browser keeps this copy’s progress separately from the localhost edition. To continue a localhost save or open the sampler in that edition, double-click **Play The Ninth Bell.command** in Finder. It opens a local page with the main journey and nine circle entrances. Keep its Terminal window open while playing and press Control-C there when finished. The packaged game needs Python 3 to serve it. Playing requires no Rust or Node installation.

From a terminal, run `make serve` and open [the main journey](http://127.0.0.1:8000/) or the [circle sampler](http://127.0.0.1:8000/playtest.html). Each sample keeps a separate checkpoint. Return to the same browser, address and port to resume. If the double-click launcher encounters another service on port 8000 it opens the next available local port and prints the address. A WebGPU-capable browser on localhost or HTTPS enables projected shadows, dynamic light, shallow-water reflection and simulated smoke. A Canvas renderer is available on other devices.

Touch the hanging cord to enter. Touch the ground to walk there. Hold farther along the route to run. Touch a prop and then the place or fitting where you want it used, or drag between them. Mara finds her footing and takes hold herself. Watch the hand, the moving line, the waterline and the people behind the apparatus. Swipe empty scenery to look along the street. Walk back when someone or something changes.

With the stage focused, Enter rings the bell. The arrow keys guide movement. Tab and Shift+Tab move among reachable objects or story cues. Enter takes or places a selected object. Escape releases a working gesture. Sound begins after an input and its setting survives reloads.

## Develop

Start with the [guide to the game](docs/game-guide.md). It connects the story, each circle’s dramatic question, the art direction, how Mara carries out a gesture, the runtime and the playtest evidence. The [agent entry point](AGENTS.md) covers local working conventions.

Install the Rust `wasm32-unknown-unknown` target and Node dependencies with `rustup target add wasm32-unknown-unknown` and `npm ci`. `make build` compiles the Rust simulation and packages the browser code. Use `make bundle` after a JavaScript-only change. Paintings, recordings, shader sources and the two production JavaScript files sit beside the Wasm in the static site.

Use one focused validation process at a time. For example, `make test-rust TEST=greed` exercises all seven countinghouse machines. `make test-js FILES=web/app/game/testing/ice-journey.test.mjs` exercises the last circle through guided character input. `node --max-old-space-size=512 tests/browser/run-stage.mjs stage` measures real WebGPU shadow and water pixels using an installed Chrome. `node --max-old-space-size=512 web/app/game/testing/rehearsal.mjs` runs the uninterrupted campaign rehearsal. See [tooling](docs/tooling.md) and the [stage architecture](docs/design/technology.md).

## Story and first-play testing

The [manuscript](docs/design/story.md), [puzzle book](docs/design/puzzles.md) and [storyboard](docs/design/storyboard.md) contain spoilers. The intended nine-hour first play is a pacing target. The complete character-guided rehearsal verifies solvability and continuity. First-time human play duration remains to be measured.

In a live play session, `window.ninthBellPlaytest()` in the browser console returns a local timing report. It distinguishes first evidence, first passage, hands-on work and return visits. For a playthrough observed from the opening, `firstReadingMs` records the attended time through Ada’s first reading, including trips back to witnesses. Further visits add to `attendedMs`. The clock pauses on hidden pages and after 90 seconds without input. The report stays in the browser unless the player chooses to copy it.
