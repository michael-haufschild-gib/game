import { build } from "esbuild";
import { readdir,readFile,rename,rm,writeFile } from "node:fs/promises";
import { basename } from "node:path";
import { packageOffline } from "./offline.mjs";

const shaders=new URL("../web/shaders/",import.meta.url);
const files=(await readdir(shaders)).filter(name=>name.endsWith(".wgsl")).sort();
const sources=await Promise.all(files.map(async name=>[name.slice(0,-5),await readFile(new URL(name,shaders),"utf8")]));
const result=await build({
  entryPoints:{house:"web/main.js",arrival:"web/foyer.js"},outdir:"web",
  bundle:true,format:"esm",target:"es2022",minify:true,charset:"utf8",write:false,
  define:{"import.meta.theatreShaders":JSON.stringify(Object.fromEntries(sources)),"import.meta.productionHouse":JSON.stringify("house.js")},
});

for(const module of result.outputFiles) {
  const staged=new URL("../web/."+basename(module.path)+"."+process.pid,import.meta.url);
  try {
    await writeFile(staged,module.contents);
    await rename(staged,module.path);
  } finally {await rm(staged,{force:true});}
}
await packageOffline();
