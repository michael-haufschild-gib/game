import { randomUUID } from "node:crypto";
import { createReadStream, createWriteStream } from "node:fs";
import { readdir, readFile, rename, rm } from "node:fs/promises";
import { extname, join, relative, sep, posix } from "node:path";
import { pipeline } from "node:stream/promises";
import { fileURLToPath } from "node:url";
import { openOfflineHead, registerOfflineAssets } from "./offline-runtime.mjs";

const web = fileURLToPath(new URL("../web/", import.meta.url));
const destination = fileURLToPath(new URL("../Play The Ninth Bell.html", import.meta.url));
const bundles = new Set(["arrival.js", "house.js"]);
const mime = new Map(Object.entries({
  ".webp":"image/webp", ".png":"image/png", ".jpg":"image/jpeg", ".jpeg":"image/jpeg",
  ".mp3":"audio/mpeg", ".ogg":"audio/ogg", ".wav":"audio/wav", ".woff2":"font/woff2",
  ".wasm":"application/wasm", ".js":"text/javascript",
}));
const xml = (s) => s.replaceAll("&","&amp;").replaceAll('"',"&quot;").replaceAll("<","&lt;").replaceAll(">","&gt;");
const literal = (s) => JSON.stringify(s).replaceAll("<", "\\u003c");

async function inventory() {
  const found = new Set();
  for (const entry of await readdir(web, {recursive:true, withFileTypes:true})) {
    if (!entry.isFile()) continue;
    const path = relative(web,join(entry.parentPath,entry.name)).split(sep).join("/");
    const ext = extname(path);
    if (bundles.has(path) || (ext !== ".js" && mime.has(ext))) found.add(path);
  }
  return found;
}

async function* asset(path) {
  yield '<script type="application/octet-stream" id="ninth-bell-file/' + xml(path) +
    '" data-mime="' + mime.get(extname(path)) + '">';
  // Stream encoding carries incomplete triples across file reads.
  yield* createReadStream(join(web,path), {encoding:"base64",highWaterMark:48*1024});
  yield "</script>\n";
}

function readPage(template) {
  const headFiles = new Map();
  const page = template.replace(/<script\b[^>]*\bid="file-entry"[^>]*>[\s\S]*?<\/script>/u,"")
    .replace(/<link\b[^>]*>/gu, tag => {
      const rel = /\brel="([^"]+)"/u.exec(tag)?.[1];
      if (rel === "preload" || rel === "modulepreload") return "";
      if (rel !== "stylesheet" && rel !== "icon") return tag;
      headFiles.set(rel, /\bhref="([^"]+)"/u.exec(tag)?.[1]);
      return "";
    });
  const script = /<script\b[^>]*\bsrc="arrival\.js"[^>]*>\s*<\/script>/u;
  if (!script.test(page) || !headFiles.get("icon") || !headFiles.get("stylesheet")) {
    throw new Error("The public entry, icon or stylesheet could not be found in web/index.html.");
  }
  const [head, rest] = page.replace(script,"").split("</head>");
  if (!rest?.includes("</body>")) throw new Error("The public index is missing its closing head or body.");
  const [body, tail] = rest.split("</body>");
  return {head,body,tail,icon:headFiles.get("icon"),stylesheet:headFiles.get("stylesheet")};
}

function prepareStyle(source, path, early) {
  return source.replace(/url\(\s*(["']?)([^)'"]+)\1\s*\)/gu, (_, quote, href) => {
    const ref = posix.join(posix.dirname(path), href.trim());
    early.add(ref);
    return 'url("' + ref + '")';
  });
}

async function* documentParts() {
  const page = readPage(await readFile(join(web,"index.html"),"utf8"));
  const files = await inventory();
  const early = new Set([page.icon]);
  const css = prepareStyle(await readFile(join(web,page.stylesheet),"utf8"), page.stylesheet, early);
  for (const path of [...early, ...bundles, "game.wasm"]) {
    if (!files.has(path)) throw new Error("Missing required offline asset: " + path);
  }
  yield page.head;
  yield "<script>(" + registerOfflineAssets.toString() + ")();</script>\n";
  for (const path of early) yield* asset(path);
  yield "<script>(" + openOfflineHead.toString() + ")(" + literal(css) + "," + literal(page.icon) + ");</script>\n";
  yield "</head>" + page.body;
  const license = await readFile(join(web,"assets/type/OFL.txt"),"utf8");
  yield '<template id="embedded-font-license">' + xml(license) + "</template>\n";
  for (const path of [...files].sort()) {
    if (!early.has(path)) yield* asset(path);
  }
  yield '<script type="module">await import(globalThis.ninthBellOfflineURL("arrival.js").href);</script>\n';
  yield "</body>" + page.tail;
}

export async function packageOffline() {
  const staged = destination + "." + randomUUID() + ".tmp";
  try {
    await pipeline(documentParts(),createWriteStream(staged,{flags:"wx"}));
    await rename(staged,destination);
  } finally {
    await rm(staged,{force:true});
  }
}
