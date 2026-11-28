import assert from "node:assert/strict";
import { projector } from "./auditorium.mjs";

const launcher=new URL("../../Play The Ninth Bell.html",import.meta.url);
const journey="ninth-bell.journey";
const sample="ninth-bell.playtest.circle.8";
const bell="Circle I · Limbo / Drowned Bell";
const sign="Circle VIII · Fraud / The Backward Shop Sign";
const timeout=30000;

const stored=(page,key)=>page.evaluate(k=>globalThis.localStorage.getItem(k),key);

async function playing(page,title){
  await page.locator('#theatre[data-ready="true"][data-started="true"]').waitFor({timeout});
  await page.waitForFunction(t=>globalThis.document.querySelector("#location")?.textContent===t,title,{timeout});
}

async function ringAndLoad(page){
  await page.goto(launcher.href);
  await page.locator('#theatre[data-ready="true"][data-started="false"]').waitFor({timeout});
  const surface=await page.locator("#projection canvas.projection").boundingBox();
  assert.ok(surface?.width>0 && surface.height>0,"The local file must project the printed stage");
  const cord=await page.locator("#rope-caption").boundingBox();
  assert.ok(cord?.width>0,"The opening rope must be visible");
  await page.mouse.click(cord.x+cord.width/2,cord.y-25);
  await playing(page,bell);
  await page.locator("#picture").focus();
  for(const key of ["Tab","Enter","Tab","Enter"])await page.keyboard.press(key);
  await page.waitForFunction(k=>{
    const r=JSON.parse(globalThis.localStorage.getItem(k));
    const m=r?.locations.find(p=>p.scene===0)?.machine;
    return r?.actorWorldX>470 && m?.[0]===1 && m[1]>.85 && m[2]>.8;
  },journey,{timeout});
}

async function readOnReturn(page){
  await page.reload();
  await playing(page,bell);
  await page.locator("#picture").focus();
  // Pass the ballast, cradle and open gate to reach the now buoyant register.
  for(const key of ["Tab","Tab","Tab","Tab","Enter"])await page.keyboard.press(key);
  await page.waitForFunction(k=>{
    const r=JSON.parse(globalThis.localStorage.getItem(k));
    return r?.findings.includes(0) && r.locations.find(p=>p.scene===0)?.machine[3]===1;
  },journey,{timeout});
}

async function visitFraud(page){
  const url=new URL(launcher);
  url.searchParams.set("circle","8");
  await page.goto(url.href);
  await playing(page,sign);
  const original=await stored(page,journey);
  assert.ok(JSON.parse(original)?.findings.includes(0),"The main journey must retain the raised register");
  await page.locator("#picture").focus();
  await page.keyboard.press("ArrowRight");
  await page.waitForFunction(k=>{
    const r=JSON.parse(globalThis.localStorage.getItem(k));
    return r?.started && Math.floor(r.actorWorldX/960)===49 && r.actorWorldX-49*960>275 &&
      r.locations.some(p=>p.scene===49) && !r.findings.includes(49);
  },sample,{timeout});
  assert.equal(await stored(page,journey),original,"Operating the file sampler must preserve the original save");
}

const browser=await projector("chrome");
try{
  const context=await browser.newContext({viewport:{width:960,height:540},deviceScaleFactor:1});
  const requests=[],errors=[];
  await context.route(/^https?:\/\//iu,route=>{
    requests.push(route.request().url());
    return route.abort();
  });
  const page=await context.newPage();
  page.on("pageerror",error=>errors.push(error.message));
  try{
    await ringAndLoad(page);
    await readOnReturn(page);
    await visitFraud(page);
  }finally{
    assert.deepEqual({requests,errors},{requests:[],errors:[]},"Offline play must issue no HTTP requests or uncaught page errors");
  }
  console.log("Local HTML opened, Mara lifted and read the saved register, and Fraud kept a separate journey.");
}finally{
  await browser.close();
}
