import { readFileSync, readdirSync, statSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { WgslReflect } from "wgsl_reflect/wgsl_reflect.module.js";
import { checkRust } from "./check-rust.mjs";
import { referenceFindings } from "./check-references.mjs";

const checked = new Set([".rs", ".wgsl", ".js", ".mjs", ".css", ".html", ".py", ".md"]);
const excluded = new Set(["node_modules", "target", "logs", ".git", ".serena"]);
const packaged = new Set(["web/arrival.js","web/house.js","Play The Ninth Bell.html"]);

function sources(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((item) => {
    const path = join(directory, item.name);
    if (item.isDirectory()) return excluded.has(item.name) ? [] : sources(path);
    return item.isFile() && checked.has(extname(path)) && !packaged.has(path) ? [path] : [];
  });
}

function checkShader(source, report) {
  const reflect = new WgslReflect(source);
  for (const fn of reflect.functions) {
    if (fn.endLine - fn.startLine + 1 > 45) report(fn.startLine, `Shader function ${fn.name} exceeds 45 lines.`);
  }
}

function inspect(path) {
  const output = [];
  const source = readFileSync(path, "utf8");
  const lines = source.trimEnd().split(/\r?\n/u);
  const report = (line, detail) => output.push(`${path}:${line}: ${detail}`);
  for (const [line, detail] of referenceFindings(path, source)) report(line, detail);
  if (path.endsWith(".md")) return output;
  if (lines.length > 240) report(241, "Source files may span at most 240 lines.");
  if (path.endsWith(".rs")) {
    checkRust(source, (offset, detail) => report(source.slice(0, offset).split("\n").length, detail));
  }
  if (path.endsWith(".wgsl")) {
    try { checkShader(source, report); }
    catch (error) { report(error.line ?? 1, error.message ?? String(error)); }
  }
  return output;
}

const requested = process.argv.slice(2);
const paths = requested.length ? requested.map(normalize) : ["."];
const files = [...new Set(paths.flatMap((path) => statSync(path).isDirectory() ? sources(path) : [path]))];
const findings = files.flatMap(inspect);
if (findings.length) {
  process.stderr.write(findings.join("\n") + "\n");
  process.exitCode = 1;
} else {
  process.stdout.write(`Checked ${files.length} source file(s).\n`);
}
