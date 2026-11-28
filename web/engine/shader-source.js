import { houseURL } from "../paths.js";

// A released theatre carries the exact shader sources for its typed uniforms.
// Authored modules opened directly in a browser still read the working files.
export async function shaderSource(name){
  const packed=import.meta.theatreShaders;
  if(packed){
    if(!Object.hasOwn(packed,name))throw new Error("Missing packaged shader "+name);
    return packed[name];
  }
  const response=await fetch(houseURL("shaders/"+name+".wgsl"));
  if(!response.ok)throw new Error("Cannot open "+name+" shader ("+response.status+")");
  return response.text();
}
