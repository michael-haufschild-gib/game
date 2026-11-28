import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { Linter } from "eslint";
import { behavioralAssertions } from "./assertions-rule.mjs";
import { checkRust } from "./check-rust.mjs";

function rustIssues(source) {
  const issues = [];
  checkRust(source, (_offset, issue) => issues.push(issue));
  return issues;
}

function jsIssues(body) {
  const config = {
    plugins: { game: { rules: { observed: behavioralAssertions } } },
    rules: { "game/observed": "error" }
  };
  return new Linter().verify(`test("door", () => { ${body} });`, config);
}

test("Rust test guard rejects missing and self-fulfilling observations", () => {
  const setup = "#[test] fn door() { let closed = drawbridge();";
  assert.match(rustIssues(setup + '// assert!(false);\n}').join(), /observable result/u);
  assert.match(rustIssues(setup + 'assert_eq!(closed, closed); }').join(), /independent/u);
  assert.match(rustIssues(setup + 'assert_eq!(1, 1, "oops"); }').join(), /independent/u);
  assert.deepEqual(rustIssues(setup + 'assert!(!closed.is_passable()); }'), []);
});

test("browser test guard requires a meaningful assertion within each case", () => {
  assert.match(jsIssues('door.open();')[0].message, /Observe behavior/u);
  assert.match(jsIssues('assert.deepEqual([2], [2]);')[0].message, /independent/u);
  assert.match(jsIssues('assert.equal(left, left);')[0].message, /independent/u);
  assert.deepEqual(jsIssues('assert.equal(door.open(), true);'), []);
  assert.deepEqual(jsIssues('assert.ok(/open/u.test(door.state));'), []);
});

test("shader function line budget reports the affected file and function", (t) => {
  const directory = mkdtempSync(join(tmpdir(), "ninth-bell-gate-"));
  t.after(() => rmSync(directory, { force: true, recursive: true }));
  const authored = join(directory, "stages");
  mkdirSync(authored);
  const shader = join(authored, "sample.wgsl");
  writeFileSync(shader, `fn flame() -> f32 {\n${"\n".repeat(46)}return 1.0;\n}\n`);
  const run = spawnSync(process.execPath, ["--max-old-space-size=512", "tools/check-source.mjs", directory, shader], { encoding: "utf8" });
  assert.equal(run.status, 1);
  assert.match(run.stderr, /sample\.wgsl:\d+: Shader function flame exceeds/u);
  assert.equal(run.stderr.trim().split("\n").length, 1, "Overlapping source scopes report the broken shader once");
});
