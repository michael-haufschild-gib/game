import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { chromium } from "playwright-core";
import { listen } from "./mobile.mjs";
import { retainDevice } from "./recovery.mjs";
import { timeCallbacks } from "./frame-time.mjs";
import { coldConnection } from "./entry.mjs";
import { watchCostumes } from "./wardrobe.mjs";
import { readPaintedCamera } from "./painted-camera.mjs";
import { followRainFrames } from "./rain-performance.mjs";

const portrait=new Set([
  "chapelportrait","weighingbench","forgedink","mouthscatch","greasewindow","plasterhands","witnesslantern","gulfqueue","witnesskeeper","galleryrail","kneading","breadlisteners",
  "rainframes","breath","linen","raincourt","fireboxes","tubespace","icehands","assayer",
  "mobile","timing","carry","entry","square","wicket","woodland","basins","windwalk","landscape","undercroft",
  "scullery","recording","density","reliefseat","peepshow","airborne","cap","hearing","curtaincall","backcourt","daylight",
  "boots","orchestra","drum","drumglass","braced","ashboard","paytube","shades","styx","hungry","wedding","depths","twodoors",
  "chair","workposes","weighhouse","voices","lastshirt","morning","flume","costume","roofseam","ironcurtain","jetproof","jetty",
  "gunwale","breadrace","fourthbowl","residentlight","maramemory","boardends","signatureleaf","waterfolio","coldhearth","boxlight","afterbell","guidespacing","truckle","rimlamp","sillwater","wetcostume","lowerhatch",
]);
const before={mobile:listen,timing:timeCallbacks,rainframes:followRainFrames,device:retainDevice,entry:coldConnection,wardrobe:watchCostumes};

export async function localServer(){
  const child=spawn("python3",["-u","-m","http.server","0","--bind","127.0.0.1"],{stdio:["ignore","pipe","ignore"]});
  const closed=once(child,"close");
  const close=async()=>{child.kill();await closed;};
  const [address]=await once(child.stdout,"data");
  const port=/port (\d+)/u.exec(String(address))?.[1];
  if(!port){await close();throw new Error("Local theatre server did not report a port");}
  return {url:"http://127.0.0.1:"+port+"/web/",close};
}

export async function projector(engine){
  if(engine==="webkit"){
    const {webkit}=await import(process.env.NINTH_BELL_WEBKIT_DRIVER ?? "playwright-core");
    return webkit.launch();
  }
  assert.equal(engine,"chrome","Unknown projector");
  return chromium.launch({channel:"chrome",args:["--js-flags=--max-old-space-size=512"]});
}
export async function auditorium(browser,caseName){
  const mobile=portrait.has(caseName);
  const viewport=mobile?{width:390,height:844}:{width:960,height:540};
  const page=await browser.newPage({viewport,isMobile:mobile,hasTouch:mobile,deviceScaleFactor:mobile?3:1});
  if(mobile)await readPaintedCamera(page);
  await before[caseName]?.(page);
  return page;
}
export async function curtainUp(page,url,expected){
  const errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  page.on("console",m=>{
    if(["error","warning"].includes(m.type()))errors.push([m.text(),m.location().url].filter(Boolean).join(" "));
  });
  await page.goto(url);
  try{
    await page.waitForFunction(()=>globalThis.document.querySelector("#rope-caption").style.left!=="",undefined,{timeout:30000});
  }catch(error){
    throw new Error(["Opening failed",await page.locator("#load").textContent(),...errors].join("\n"),{cause:error});
  }
  assert.equal(await page.locator("#projection").getAttribute("data-renderer"),expected,errors.join("\n"));
  return errors;
}
