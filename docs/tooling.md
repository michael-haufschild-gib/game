# Build and verify The Ninth Bell

Use Rust 1.92 or later, the wasm32-unknown-unknown target, Cargo with Clippy and rustfmt, Node 24 or later, npm, Make and Python 3. The game ships as a static site. Its Rust simulation uses the standard library. JavaScript quality tools are development dependencies locked in package-lock.json.

## Build and play

From the project directory, install the target once, then build the static site.

```sh
rustup target add wasm32-unknown-unknown
npm ci --no-audit --no-fund
make build
make serve
```

Open http://127.0.0.1:8000 in a WebGPU browser. Set another port with `make serve PORT=8090`. Stop the foreground server with Ctrl-C. It serves only the web directory on loopback. A phone needs an HTTPS origin to use WebGPU. Serving an unencrypted LAN address does not provide a secure context.

The build selects the locked Cargo package, compiles one optimized release library, then atomically replaces web/game.wasm. esbuild packages the entry and game modules as web/arrival.js and web/house.js. Each is replaced only after successful compilation. The build also writes `Play The Ninth Bell.html` in the project root for direct file opening, with the release code, Wasm and media embedded. Run `make bundle` to refresh both browser editions without rebuilding Rust. Cargo's configured target directory is respected.

## Focused commands

Install lint dependencies with `npm ci --ignore-scripts --no-audit --no-fund`. These commands run individually. Substitute the changed source path, Cargo integration target or test name.

| Check | Command |
| --- | --- |
| Rust formatting | `rustfmt --edition 2024 --check path/to/module.rs` |
| Rust native lints | `make lint-rust` |
| Rust integration-test lints | `make lint-rust TEST=integration_target` |
| Wasm-specific lints | `make lint-wasm` |
| One native integration test file | `make test-rust TEST=integration_target` |
| One native unit test | `make test-rust FILTER=test_name` |
| One JS behavior suite | `make test-js FILES=tools/tooling.test.mjs` |
| Changed JavaScript | `make lint-web FILES="web/module.js tools/check-source.mjs"` |
| Rust, shader or source-size checks | `make check-source FILES="src/lib.rs web/shader.wgsl"` |

Check machine memory and existing runners before invoking heavy jobs. Cargo uses one build job and one test thread. Node validation uses one test worker and a 512 MiB old-space limit. The Makefile runs targets serially. No command uses a watch process, persistent compiler daemon, coverage, browser video or trace.

## Quality gates

Cargo denies Rust warnings and Clippy's standard correctness, suspicious, style, complexity, performance and test assertions on constants. The additional rules cap cognitive complexity at 12, nesting at 4, function size at 45 Clippy-counted lines and parameters at 6. Debug macros, unfinished code, unwrap, expect and undocumented unsafe blocks fail lint.

ESLint treats diagnostics as errors, rejects inline suppressions and checks browser and Node globals according to the file. Functions may have at most 45 substantive lines, six parameters, complexity 12 and nesting depth 3. The source checker caps authored Rust, JavaScript, WGSL, CSS, HTML and Python files at 240 physical lines. It parses WGSL and limits each shader function to 45 physical lines. GPU-device pipeline creation supplies the final shader validation.

Tests must observe what a caller can do, including a counterexample for the condition each puzzle gates. In native tests, use assert macros or an observable helper named assert_…; a panic test must specify the expected error. Node test cases use node:test and node:assert/strict, or an assert… helper. The test checks detect missing assertions, obvious literal-only expectations, self comparisons and skipped Rust or JavaScript tests. A review or deliberate behavioral mutation is needed to establish that an assertion would fail for the relevant defect. The tooling regression suite exercises the detectors on both live and vacuous examples.
