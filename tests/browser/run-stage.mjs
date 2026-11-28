import assert from "node:assert/strict";
import { localServer,projector,auditorium,curtainUp } from "./auditorium.mjs";
import { touchOpening } from "./mobile.mjs";
import { deviceRecovery,keyboardOpening } from "./recovery.mjs";
import { distantPerformance } from "./distant.mjs";
import { verifyRegistration } from "./registration.mjs";
import { landscapeCaptions } from "./landscape.mjs";
import { understudyPortrait } from "./undercroft.mjs";
import { sculleryPortrait } from "./scullery.mjs";
import { recordingWalksPortrait } from "./recording-walks.mjs";
import { woodlandPortrait } from "./woodland.mjs";
import { windwalkPortrait } from "./windwalk.mjs";
import { wicketPortrait } from "./wicket.mjs";
import { contactSheets } from "./contact-sheets.mjs";
import { carryLook } from "./carry-look.mjs";
import { stageTiming } from "./frame-time.mjs";
import { coldEntry,squareSound } from "./entry.mjs";
import { displacedCostume } from "./wardrobe.mjs";

const checks={
  sampler:async page=>(await import("./playtest-entry.mjs")).playtestEntry(page),
  breadlisteners:async page=>(await import("./bread-listeners.mjs")).breadListenersPortrait(page,process.env.NINTH_BELL_EVIDENCE),
  kneading:async page=>(await import("./kneading.mjs")).kneadingPortrait(page,process.env.NINTH_BELL_EVIDENCE),
  galleryrail:async page=>(await import("./gallery-rail.mjs")).galleryRailPortrait(page,process.env.NINTH_BELL_EVIDENCE),
  witnesskeeper:async page=>(await import("./witness-keeper.mjs")).witnessKeeperPortrait(page,process.env.NINTH_BELL_EVIDENCE),
  gulfqueue:async page=>(await import("./gulf-queue.mjs")).gulfQueuePortrait(page,process.env.NINTH_BELL_EVIDENCE),
  witnesslantern:async page=>(await import("./witness-lantern.mjs")).witnessLanternPortrait(page,process.env.NINTH_BELL_EVIDENCE),
  plasterhands:async page=>(await import("./plaster-hands.mjs")).plasterHandsPortrait(page,process.env.NINTH_BELL_EVIDENCE),
  weighingbench:async page=>(await import("./weighing-bench.mjs")).weighingBenchPortrait(page,process.env.NINTH_BELL_EVIDENCE),
  forgedink:async page=>(await import("./forged-ink.mjs")).forgedInkPortrait(page,process.env.NINTH_BELL_EVIDENCE),
  mouthscatch:async page=>(await import("./mouths-catch.mjs")).mouthsCatchPortrait(page,process.env.NINTH_BELL_EVIDENCE),
  chapelair:async page=>(await import("./chapel-air.mjs")).chapelAir(page),
  chapelportrait:async page=>(await import("./chapel-air.mjs")).chapelPortrait(page,process.env.NINTH_BELL_EVIDENCE),
  rainframes:async page=>(await import("./rain-performance.mjs")).rainPerformance(page),
  breath:async page=>(await import("./breath.mjs")).coldBreath(page,process.env.NINTH_BELL_EVIDENCE),
  linen:async page=>(await import("./feast-linen.mjs")).linenPortrait(page),
  raincourt:async page=>(await import("./rain-gallery.mjs")).rainGalleryPortrait(page,process.env.NINTH_BELL_EVIDENCE),
  assayer:async page=>(await import("./assayer.mjs")).assayerPortrait(page,process.env.NINTH_BELL_EVIDENCE),
  fireboxes:async page=>(await import("./fireboxes.mjs")).workingFires(page,process.env.NINTH_BELL_EVIDENCE),
  rimlamp:async page=>(await import("./rim-lamp.mjs")).rimLampPortrait(page,process.env.NINTH_BELL_EVIDENCE),
  sillwater:async page=>(await import("./sill-water.mjs")).sillWaterPortrait(page,process.env.NINTH_BELL_EVIDENCE),
  truckle:async page=>(await import("./truckle.mjs")).trucklePortrait(page,process.env.NINTH_BELL_EVIDENCE),
  wetcostume:async page=>(await import("./wet-costume.mjs")).wetCostumePortrait(page,process.env.NINTH_BELL_EVIDENCE),
  lowerhatch:async page=>(await import("./lower-hatch.mjs")).lowerHatchPortrait(page,process.env.NINTH_BELL_EVIDENCE),
  icehands:async page=>(await import("./ice-hands.mjs")).iceHandsPortrait(page,process.env.NINTH_BELL_EVIDENCE),
  guidespacing:async page=>(await import("./guide-spacing.mjs")).guideSpacingPortrait(page,process.env.NINTH_BELL_EVIDENCE),
  afterbell:async page=>(await import("./afterbell.mjs")).afterBellPortrait(page,process.env.NINTH_BELL_EVIDENCE),
  residentlight:async page=>(await import("./resident-light.mjs")).residentLighting(page,process.env.NINTH_BELL_EVIDENCE),
  greasewindow:async page=>(await import("./grease-window.mjs")).greaseWindowPortrait(page,process.env.NINTH_BELL_EVIDENCE),
  boardends:async page=>(await import("./board-ends.mjs")).boardEndsPortrait(page,process.env.NINTH_BELL_EVIDENCE),
  signatureleaf:async page=>(await import("./signature-leaf.mjs")).signatureLeafPortrait(page,process.env.NINTH_BELL_EVIDENCE),
  maramemory:async page=>(await import("./maras-memory.mjs")).maraMemoryPortrait(page,process.env.NINTH_BELL_EVIDENCE),
  coldhearth:async page=>(await import("./cold-hearth.mjs")).coldHearthPortrait(page,process.env.NINTH_BELL_EVIDENCE),
  boxlight:async page=>(await import("./gallery-boxes.mjs")).galleryBoxes(page,process.env.NINTH_BELL_EVIDENCE),
  waterfolio:async page=>(await import("./water-folio.mjs")).waterFolioPortrait(page,process.env.NINTH_BELL_EVIDENCE),
  fourthbowl:async page=>(await import("./fourth-bowl.mjs")).rationPortrait(page,process.env.NINTH_BELL_EVIDENCE),
  breadrace:async page=>(await import("./bread-race.mjs")).breadRacePortrait(page),
  gunwale:async page=>(await import("./gunwale.mjs")).gunwalePortrait(page,process.env.NINTH_BELL_EVIDENCE),
  jetproof:async page=>(await import("./jet-and-proof.mjs")).jetAndProof(page),
  jetty:async page=>(await import("./jetty-song.mjs")).jettyPortrait(page,process.env.NINTH_BELL_EVIDENCE),
  ironcurtain:async page=>(await import("./iron-curtain.mjs")).ironPortrait(page,process.env.NINTH_BELL_EVIDENCE),
  costume:async page=>(await import("./costume-light.mjs")).costumePortrait(page),
  morning:async page=>(await import("./morning.mjs")).morningPortrait(page,process.env.NINTH_BELL_EVIDENCE),
  flume:async page=>(await import("./flume.mjs")).flumePortrait(page,process.env.NINTH_BELL_EVIDENCE),
  roofseam:async page=>(await import("./roofseam.mjs")).roofPortrait(page,process.env.NINTH_BELL_EVIDENCE),
  drumglass:async page=>(await import("./drum-glass.mjs")).drumGlassPortrait(page),
  lastshirt:async page=>(await import("./lastshirt.mjs")).lastShirtPortrait(page,process.env.NINTH_BELL_EVIDENCE),
  bronze:async page=>{
    const r=await page.evaluate(async()=>(await import("../tests/browser/foundry-light-probe.mjs")).foundryLight());
    assert.ok(r.east-r.west>6 && r.points.every(n=>n>150) && Math.abs(r.turn)>.07,JSON.stringify(r));
    assert.equal(r.wall+r.clapper+r.onSkin,0,JSON.stringify(r));
    console.log("Reversed light on a swinging engraved shell, clear clapper and untouched skin",r);
  },
  voices:async page=>(await import("./hearing-voices.mjs")).hearingVoicesPortrait(page,process.env.NINTH_BELL_EVIDENCE),
  weighhouse:async page=>(await import("./weighhouse.mjs")).weighhousePortrait(page,process.env.NINTH_BELL_EVIDENCE),
  chair:async page=>(await import("./chairlight.mjs")).chairPortrait(page,process.env.NINTH_BELL_EVIDENCE),
  workposes:async page=>(await import("./work-poses.mjs")).workPosesPortrait(page),
  twodoors:async page=>(await import("./twodoors.mjs")).twoDoorsPortrait(page,process.env.NINTH_BELL_EVIDENCE),
  depths:async page=>(await import("./lower-shades.mjs")).depthsPortrait(page,process.env.NINTH_BELL_EVIDENCE),
  wedding:async page=>(await import("./wedding.mjs")).weddingPortrait(page),
  hungry:async page=>(await import("./hungry.mjs")).hungryPortrait(page,process.env.NINTH_BELL_EVIDENCE),
  shades:async page=>(await import("./shades.mjs")).shadesPortrait(page,process.env.NINTH_BELL_EVIDENCE),
  styx:async page=>(await import("./styx.mjs")).styxPortrait(page,process.env.NINTH_BELL_EVIDENCE),
  ashboard:async page=>(await import("./ashboard.mjs")).ashBoardPortrait(page,process.env.NINTH_BELL_EVIDENCE),
  paytube:async page=>(await import("./paytube.mjs")).payTubePortrait(page,process.env.NINTH_BELL_EVIDENCE),
  braced:async page=>(await import("./braced-work.mjs")).bracedWorkPortrait(page),
  drum:async page=>(await import("./drum.mjs")).drumPortrait(page,process.env.NINTH_BELL_EVIDENCE),
  orchestra:async page=>(await import("./paperorchestra.mjs")).paperOrchestraPortrait(page,process.env.NINTH_BELL_EVIDENCE),
  boots:async page=>(await import("./boot-contact.mjs")).bootContactPortrait(page,process.env.NINTH_BELL_EVIDENCE),
  backcourt:async page=>(await import("./backcourt.mjs")).backCourtPortrait(page,process.env.NINTH_BELL_EVIDENCE),
  daylight:async page=>(await import("./daylight.mjs")).daylightPortrait(page,process.env.NINTH_BELL_EVIDENCE),
  curtaincall:async page=>(await import("./curtaincall.mjs")).curtainCallPortrait(page,process.env.NINTH_BELL_EVIDENCE),
  hearing:async page=>(await import("./hearing.mjs")).hearingPortrait(page,process.env.NINTH_BELL_EVIDENCE),
  cap:async page=>(await import("./silvio-cap.mjs")).silvioCapPortrait(page,process.env.NINTH_BELL_EVIDENCE),
  airborne:async page=>(await import("./airborne.mjs")).airbornePortrait(page,process.env.NINTH_BELL_EVIDENCE),
  peepshow:async page=>(await import("./peepshow.mjs")).peepshowPortrait(page,process.env.NINTH_BELL_EVIDENCE),
  reliefseat:async page=>(await import("./reliefseat.mjs")).reliefSeatPortrait(page,process.env.NINTH_BELL_EVIDENCE),
  density:async page=>(await import("./cutout-density.mjs")).cutoutDensityPortrait(page,process.env.NINTH_BELL_EVIDENCE),
  backdepth:async page=>(await import("./depth-haze.mjs")).backclothDepth(page,process.env.NINTH_BELL_EVIDENCE),
  scullery:page=>sculleryPortrait(page,process.env.NINTH_BELL_EVIDENCE),
  recording:page=>recordingWalksPortrait(page,process.env.NINTH_BELL_EVIDENCE),
  landscape:landscapeCaptions,undercroft:page=>understudyPortrait(page,process.env.NINTH_BELL_EVIDENCE),
  windwalk:page=>windwalkPortrait(page,process.env.NINTH_BELL_EVIDENCE),
  basins:verifyBasins,
  woodland:page=>woodlandPortrait(page,process.env.NINTH_BELL_EVIDENCE),
  wicket:page=>wicketPortrait(page,process.env.NINTH_BELL_EVIDENCE),
  distant:page=>distantPerformance(page,process.env.NINTH_BELL_EVIDENCE),
  registration:page=>verifyRegistration(page,process.env.NINTH_BELL_EVIDENCE),
  timing:stageTiming, sheets:page=>contactSheets(page,process.env.NINTH_BELL_EVIDENCE),
  lantern:verifyLantern, lamps:verifyLamps, sound:verifyTubes, keyboard:keyboardOpening, device:deviceRecovery,
  tubespace:async page=>(await import("./pipe-listener.mjs")).pipeListenerPortrait(page),
  mobile:page=>touchOpening(page,process.env.NINTH_BELL_EVIDENCE),
  carry:carryLook, entry:coldEntry, square:squareSound, wardrobe:displacedCostume,
  river:verifyRiver, stage:verifyShadows, air:verifyAir, opening:verifyOpening,
};

async function verifyBasins(page){
  const result=await page.evaluate(async()=>(await import("../tests/browser/basin-probe.mjs")).checkBasinPixels());
  console.log("Portrait WebGPU casting-glass surface readback",result);
  assert.equal(result.renderer,"WebGPU");
  assert.ok(result.bronze>12 && result.iron===0,"only the loaded bronze glass should have moving surface pixels");
}

async function verifyShadows(page) {
  const r=await page.evaluate(async ()=>(await import("../tests/browser/stage-probe.mjs")).probeStage());
  console.log("WebGPU shadow and water readback",r);
  const castShadow=([bare,blocked,moved])=>blocked+3<bare && blocked+3<moved;
  assert.ok(castShadow(r.downstage),"the left lamp must cast the body's silhouette on the right wall");
  assert.ok(castShadow(r.upstage),"moving the light must carry the shadow to the opposite wall");
  assert.ok(castShadow(r.gear),"a passing body must interrupt the lamp on an opaque working prop");
  assert.equal(r.dry,0,"disturbing the shallow-water sheet must preserve the dry wall");
  assert.ok(r.water>0.12,"displaced water must refract the reflections in the framebuffer");
  assert.ok(r.flyTravel>117 && r.flyTravel<119,"a 100-pixel floor move must pass the close hanging faster");
}

async function verifyRiver(page) {
  const result=await page.evaluate(async()=>(await import("../tests/browser/river-probe.mjs")).probeRiver());
  console.log("Measured river surface, wheels and dry masonry",result);
  const {wheels}=result;
  for(const water of [result.water,result.fallback]) {
    assert.equal(water.isolated,0,"a splash in the footlight canal cannot reach the inland river");
    assert.equal(water.masonry,0,"water cannot shear the dry stones of the far quay");
    assert.ok(water.stream>.12 && water.front>.15,"the two native fields must move their own reflections");
  }
  assert.ok(wheels.first>.32 && wheels.second>.28,"each mill head must rotate under its own native race");
  assert.equal(wheels.still,0,"undelivered water cannot run the second wheel");
}

async function verifyAir(page) {
  const result = await page.evaluate(async () => (await import("../tests/browser/air-probe.mjs")).probeAir());
  assert.deepEqual(result.before, [0, 0, 0], "unlit air starts clear");
  assert.deepEqual(result.glass,[0,0,0],"bright amber glass must leave the smoke field clear");
  const [density, above, below] = result.after;
  assert.ok(density > 1 && above > below + 0.1, "heated lamp air must rise above the source");
  console.log("Smoke density from the GPU", result);
}

async function verifyOpening(page) {
  const cap = await page.locator("#rope-caption").boundingBox();
  await page.mouse.click(cap.x + cap.width / 2, cap.y - 25);
  await page.waitForFunction(() => globalThis.document.querySelector("#theatre").dataset.started === "true");
  await page.mouse.click(325, 406);
  await page.mouse.click(491, 287);
  await page.waitForFunction(() => {
    const save = JSON.parse(localStorage.getItem("ninth-bell.journey"));
    return save?.actorWorldX > 470 && save.locations[0]?.machine[0] === 1;
  }, undefined, { timeout: 13000 });
  assert.match(await page.locator("#line").textContent(), /lead|water|register|wicker|weight/iu);
  console.log("Mara crossed the stage and attached the weight at the tackle.");
}

async function verifyLantern(page) {
  const light=await page.evaluate(async()=>(await import("../tests/browser/lantern-probe.mjs")).promptPhotometry());
  console.log("Wall light while Mara carries Silvio’s lantern",light);
  assert.equal(light.renderer,"WebGPU");
  assert.ok(light.footTravel>280 && Math.abs(light.last[0]-light.first[0]-light.footTravel)<40);
  for(const area of [light.firstWall,light.lastWall]) {
    assert.ok(area.mean>1 && area.pixels>220,"The lamp in her hand must expose the nearby set");
  }
  assert.ok(light.leftBehind.mean<light.firstWall.mean*.18,"The first wall must fall dark after she leaves it");
}

async function verifyLamps(page) {
  const result=await page.evaluate(async()=>(await import("../tests/browser/practicals.mjs")).examinePracticals());
  assert.equal(result.counts.length,64,"every room and the waking square must paint");
  for(const [scene,minimum] of [[1,1],[4,1],[5,1],[17,2],[26,1],[49,1],[53,2]]) {
    assert.ok(result.counts[scene]>=minimum,"Missing a light drawn by the apparatus in room "+scene);
  }
  console.log("Scenic practicals through the whole route",result);
}

async function verifyTubes(page) {
  const notes=await page.evaluate(async()=>(await import("../tests/browser/sound-probe.mjs")).hearTubes());
  for(const note of notes) {
    assert.ok(Math.abs(note.frequency-note.hz)<=2,`${note.voice} must ring at its native pipe frequency`);
    assert.ok(note.tail>.00012 && note.brightness<.13,"the tube needs a rounded, audible tail");
  }
  console.log("Measured tube resonances",notes);
}

async function run() {
  const [caseName,engine="chrome",expected="WebGPU"]=process.argv.slice(2);
  const verify=checks[caseName];
  if(!verify)throw new Error("Unknown stage check "+caseName);
  const server = await localServer();
  let browser;
  try {
    browser=await projector(engine);
    const page=await auditorium(browser,caseName);
    const errors=await curtainUp(page,server.url,expected);
    await verify(page);
    assert.deepEqual(errors, [], "browser should run without GPU or script errors");
  } finally {
    try {await browser?.close();} finally {await server.close();}
  }
}

await run();
