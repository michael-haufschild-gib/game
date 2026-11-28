# Working on The Ninth Bell

Start with the [game and production guide](docs/game-guide.md). It explains whose story this is, how to play, how the nine circles join, which sources own an effect or a piece of evidence, and where the current evidence runs out.

Play the opening before changing the controls, camera or presentation. Open `Play The Ninth Bell.command` on a Mac or run `make serve` and visit `http://127.0.0.1:8000/`. Use `/playtest.html` to enter a specific circle with its own save. The player may already have a long main journey in this browser. Use a separate browser profile for tests that replace local storage.

Edit the authored modules. Rust in `src/` compiles to `web/game.wasm`. The browser entry and the house are built from `web/app/boot/foyer.js` and `web/app/boot/main.js`. `web/arrival.js` and `web/house.js` are generated. Run `make build` for Rust changes and `make bundle` for browser code or shader changes before checking the packaged game.

Use one focused check at a time on this shared laptop. Check memory and existing validation processes before starting. Use the single-worker commands in [tooling](docs/tooling.md). A changed handhold calls for a real gesture at the painted target. A changed light calls for observing actual pixels when the light or blocker moves. A changed puzzle calls for exercising a plausible mistake, its recovery and the earned state on reload. Preserve old checkpoints. Keep story decisions, apparatus behavior and their docs together.
