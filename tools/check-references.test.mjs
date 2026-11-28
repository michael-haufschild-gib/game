import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import test from "node:test";
import { referenceFindings } from "./check-references.mjs";

function theatre(t, files) {
  const root = mkdtempSync(join(tmpdir(), "ninth-bell-paths-"));
  t.after(() => rmSync(root, { force: true, recursive: true }));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  const findings = (path) => referenceFindings(join(root, path), files[path], root).map(([line, detail]) => line + ": " + detail);
  return { root, findings };
}

test("a module import that names a moved file is reported at its line", (t) => {
  const { findings } = theatre(t, {
    "web/app/game/journey.js": "import { hands } from \"../input/hands.js\";\nimport { trail } from \"../../play/trail.js\";\nexport { tread } from \"./tread.js?fresh\";\n",
    "web/app/game/tread.js": "export const tread = 1;\n",
    "web/app/input/hands.js": "export const hands = 1;\n",
  });
  assert.deepEqual(findings("web/app/game/journey.js"), ["2: Import \"../../play/trail.js\" does not resolve to a file."]);
});

test("houseURL paths resolve from web/, including the folder of a concatenated name", (t) => {
  const { findings } = theatre(t, {
    "web/app/boot/paths.js": "export function houseURL(path) { return path; }\n",
    "web/app/circles/04-greed/reliefseat/art/card.webp": "",
    "web/app/circles/04-greed/reliefseat/paper.js": "a.src=houseURL(\"app/circles/04-greed/reliefseat/art/\"+key+\".webp\");\nb.src=houseURL(\"reliefseat/art/\"+key+\".webp\");\nc.src=houseURL(`app/${key}.webp`);\n",
  });
  assert.deepEqual(findings("web/app/circles/04-greed/reliefseat/paper.js"), ["2: houseURL path \"reliefseat/art/\" names nothing under web/."]);
});

test("a browser case may import a module relative to its page in web/", (t) => {
  const { findings } = theatre(t, {
    "web/app/engine/viewport.js": "export const view = 1;\n",
    "tests/browser/mobile.mjs": "await page.evaluate(async()=>(await import(\"./app/engine/viewport.js\")).view);\nawait page.evaluate(async()=>(await import(\"./engine/viewport.js\")).view);\n",
  });
  assert.deepEqual(findings("tests/browser/mobile.mjs"), ["2: Import \"./engine/viewport.js\" does not resolve to a file."]);
});

test("document links must resolve, while code samples are not read as links", (t) => {
  const { findings } = theatre(t, {
    "web/app/game/journey.js": "",
    "docs/engineering/map.md": "[Journey](../../web/app/game/journey.js#L4)\n[Old journey](../../web/play/journey.js)\n```md\n[sample](missing.md)\n```\n[site](https://example.org/) [top](#map)\n",
  });
  assert.deepEqual(findings("docs/engineering/map.md"), ["2: Link \"../../web/play/journey.js\" does not resolve."]);
});

test("the source check fails with the file and line of an unresolved import", (t) => {
  const { root } = theatre(t, { "stage/scene.js": "\nimport { wings } from \"./wings.js\";\n" });
  const scene = join(root, "stage/scene.js");
  const run = spawnSync(process.execPath, ["--max-old-space-size=512", "tools/check-source.mjs", scene], { encoding: "utf8" });
  assert.equal(run.status, 1);
  assert.match(run.stderr, /scene\.js:2: Import "\.\/wings\.js" does not resolve to a file\./u);
});
