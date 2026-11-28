import { entryFor,entryRecord,expectedRoom,readStored } from "./arrival-state.js";
import { houseURL } from "./paths.js";
import { wing } from "../scenery/plates/wings.js";

const entry=entryFor(location.search),prior=readStored(entry.key);
const room=prior?.started?expectedRoom(prior):entry.scene??0;
const url=houseURL(`assets/${wing(room)[0]}.webp`);
const face=document.documentElement;
face.dataset.arrival=prior?.started===true || entry.scene!==null?"return":"opening";
if(room!==56)face.style.setProperty("--printed-wing",`url("${url.href}")`);

async function engine(){
  const response=await fetch(houseURL("game.wasm"));
  if(!response.ok)throw new Error(`Cannot load the theatre engine (${response.status}).`);
  const streaming=response.headers.get("content-type")?.split(";")[0]==="application/wasm";
  const result=streaming?await WebAssembly.instantiateStreaming(response):await WebAssembly.instantiate(await response.arrayBuffer());
  return result.instance.exports;
}
async function enter(){
  const house=houseURL(import.meta.productionHouse??"app/boot/main.js");
  const play=import(house.href);
  const winter=room===56?play.then(module=>module.winterPoster(prior)).catch(()=>null):null;
  const [company,simulation]=await Promise.all([play,engine()]);
  await company.openHouse(simulation,winter,{key:entry.key,prior:entryRecord(simulation,entry,prior)});
}
enter().catch(error=>{
  console.error(error);
  document.querySelector("#load").textContent="The theatre could not open. Reload to try again.";
});
