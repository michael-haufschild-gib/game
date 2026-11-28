.DEFAULT_GOAL := help
.NOTPARALLEL:
PORT ?= 8000
WASM_TARGET := wasm32-unknown-unknown

.PHONY: help build bundle serve lint-rust lint-wasm lint-web check-source test-rust test-js depth depth-status

help:
	@echo "make build | bundle | serve | lint-rust | lint-wasm | lint-web | check-source | test-rust | test-js | depth | depth-status"
	@echo "Scoped checks accept FILES=path, TEST=integration_target or FILTER=test_name."

build:
	cargo build --locked --release --target $(WASM_TARGET) --lib
	@python3 tools/package-wasm.py
	@$(MAKE) bundle

bundle:
	GOMAXPROCS=1 node --max-old-space-size=512 tools/bundle.mjs

serve:
	python3 -m http.server $(PORT) --bind 127.0.0.1 --directory web

# Depth maps for the backcloths; regenerate after repainting a plate, then make bundle.
depth:
	node tools/depth-maps.mjs generate $(KEYS)

depth-status:
	node tools/depth-maps.mjs status

lint-rust:
	cargo clippy --locked $(if $(TEST),--test $(TEST),--lib) -- -D warnings

lint-wasm:
	cargo clippy --locked --target $(WASM_TARGET) --lib -- -D warnings

lint-web:
	npm run lint -- $(if $(FILES),$(FILES),.)

check-source:
	npm run check:source -- $(FILES)

test-rust:
	cargo test --locked $(if $(TEST),--test $(TEST),--lib) $(FILTER) -- --test-threads=1

test-js:
	npm test -- $(FILES)
