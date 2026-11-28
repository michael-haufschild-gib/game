// Every relative path an authored source or document names must exist.
// Module specifiers resolve from their file and houseURL paths from web/.
// A dynamic import in a browser case may instead be relative to its page in web/.
import { statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = fileURLToPath(new URL("..", import.meta.url));
const spec = String.raw`\.{1,2}/[^"'\x60\n]*`;
const importForms = [
  ["module", new RegExp(String.raw`\bfrom\s*(["'])(${spec})\1`, "gu")],
  ["module", new RegExp(String.raw`\bimport\s*(["'])(${spec})\1`, "gu")],
  ["dynamic", new RegExp(String.raw`\bimport\s*\(\s*(["'\x60])(${spec})\1\s*[,)]`, "gu")],
];
const urlForm = /\bnew URL\(\s*(["'])(\.{1,2}\/[^"'\n]*)\1(\s*\+)?[^;]*?,\s*import\.meta\.url\s*\)/gu;
const houseCall = /\bhouseURL\(((?:[^()]|\([^()]*\))*)\)/gu;
const literal = /(["'\x60])((?:(?!\1)[^\\\n])*)\1(\s*\+)?/gu;
const linkForm = /\]\(\s*(<[^>\n]+>|[^)\s]+)(?:\s+"[^"\n]*")?\s*\)/gu;
const definitionForm = /^ {0,3}\[[^\]\n]+\]:\s*(\S+)/gmu;
const external = /^(?:[a-z][\w+.-]*:|#|\/)/iu;

function present(path, wanted) {
  try {
    const entry = statSync(path);
    return entry.isFile() || (wanted !== "file" && entry.isDirectory());
  } catch {
    return false;
  }
}

const lineAt = (source, index) => source.slice(0, index).split("\n").length;
const bare = (path) => path.replace(/[?#].*$/su, "");
const within = (path, folder) => !relative(folder, path).startsWith("..");

// A concatenated or templated path is checked up to its last complete folder.
function fixedPart(text, continued) {
  const open = text.indexOf("$" + "{");
  if (open < 0 && !continued) return text;
  const head = open < 0 ? text : text.slice(0, open);
  return head.slice(0, head.lastIndexOf("/") + 1);
}

function importFindings(path, source, root) {
  const findings = [];
  const page = join(root, "web");
  const browserCase = within(resolve(path), join(root, "tests", "browser"));
  for (const [kind, form] of importForms) {
    for (const match of source.matchAll(form)) {
      const target = bare(match[2]);
      if (present(resolve(dirname(path), target), "file")) continue;
      if (kind === "dynamic" && browserCase && present(resolve(page, target), "file")) continue;
      findings.push([lineAt(source, match.index), "Import \"" + match[2] + "\" does not resolve to a file."]);
    }
  }
  return findings;
}

function urlFindings(path, source) {
  const findings = [];
  for (const match of source.matchAll(urlForm)) {
    const target = fixedPart(bare(match[2]), Boolean(match[3]));
    if (present(resolve(dirname(path), target), "any")) continue;
    findings.push([lineAt(source, match.index), "URL \"" + match[2] + "\" does not resolve from this module."]);
  }
  return findings;
}

function houseFindings(source, root) {
  const findings = [];
  for (const call of source.matchAll(houseCall)) {
    for (const match of call[1].matchAll(literal)) {
      const suffix = call[1].slice(0, match.index).trimEnd().endsWith("+");
      const target = fixedPart(match[2], Boolean(match[3]));
      if (suffix || !target || present(join(root, "web", target), "any")) continue;
      findings.push([lineAt(source, call.index), "houseURL path \"" + match[2] + "\" names nothing under web/."]);
    }
  }
  return findings;
}

// Code samples are blanked so that only links in prose are read.
function proseOnly(source) {
  const blank = (text) => text.replace(/[^\n]/gu, " ");
  return source.replace(/^(\x60{3,}|~{3,})[^\n]*\n[\s\S]*?^\1[^\n]*$/gmu, blank).replace(/\x60[^\x60\n]*\x60/gu, blank);
}

function linkFindings(path, source) {
  const findings = [];
  const prose = proseOnly(source);
  for (const match of [...prose.matchAll(linkForm), ...prose.matchAll(definitionForm)]) {
    const target = match[1].replace(/^<|>$/gu, "");
    if (external.test(target)) continue;
    const local = decodeURIComponent(bare(target));
    if (!local || present(resolve(dirname(path), local), "any")) continue;
    findings.push([lineAt(source, match.index), "Link \"" + target + "\" does not resolve."]);
  }
  return findings;
}

// Returns [line, detail] pairs. The root holds web/ and tests/browser/.
export function referenceFindings(path, source, root = projectRoot) {
  if (path.endsWith(".md")) return linkFindings(path, source);
  if (!/\.m?js$/u.test(path)) return [];
  return [...importFindings(path, source, root), ...urlFindings(path, source), ...houseFindings(source, root)];
}
