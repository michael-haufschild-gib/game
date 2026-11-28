"""Publish Cargo's optimized module atomically to the static site."""

import json
import os
import shutil
import subprocess
import tempfile
from pathlib import Path


def package():
    metadata = subprocess.check_output(
        ["cargo", "metadata", "--locked", "--no-deps", "--format-version=1"],
        text=True,
    )
    target_dir = Path(json.loads(metadata)["target_directory"])
    source = target_dir / "wasm32-unknown-unknown/release/ninth_bell.wasm"
    destination = Path("web/game.wasm")
    with tempfile.NamedTemporaryFile(dir=destination.parent, delete=False) as staging:
        staged = Path(staging.name)
    try:
        shutil.copyfile(source, staged)
        staged.chmod(0o644)
        os.replace(staged, destination)
    finally:
        staged.unlink(missing_ok=True)


if __name__ == "__main__":
    package()
