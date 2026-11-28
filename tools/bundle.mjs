import { build } from "esbuild";
import { readdir,readFile,rename,rm,writeFile } from "node:fs/promises";
import { basename,sep } from "node:path";
import { packageOffline } from "./offline.mjs";

// Every WGSL file under web/app, keyed by its path without the extension, so
// an effect's shader can live beside the module that owns it.
const app=new URL("../web/app/",import.meta.url);
const files=(await readdir(app,{recursive:true})).filter(name=>name.endsWith(".wgsl")).sort();
const sources=await Promise.all(files.map(async name=>[name.slice(0,-5).split(sep).join("/"),await readFile(new URL(name,app),"utf8")]));
const result=await build({
  entryPoints:{house:"web/app/boot/main.js",arrival:"web/app/boot/foyer.js"},outdir:"web",
  bundle:true,format:"esm",target:"es2022",minify:true,charset:"utf8",write:false,
  define:{"import.meta.theatreShaders":JSON.stringify(Object.fromEntries(sources)),"import.meta.productionHouse":JSON.stringify("house.js"),"import.meta.theatreRoot":JSON.stringify("./")},
});

for(const module of result.outputFiles) {
  const staged=new URL("../web/."+basename(module.path)+"."+process.pid,import.meta.url);
  try {
    await writeFile(staged,module.contents);
    await rename(staged,module.path);
  } finally {await rm(staged,{force:true});}
}
await packageOffline();
