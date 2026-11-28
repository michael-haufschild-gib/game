import assert from "node:assert/strict";
import test from "node:test";
import { heatPlume } from "./emission.js";
import { hearCoals } from "./sound.js";
import { lightsInView } from "../../lighting/incident.js";
import { houseFixtures } from "../../lighting/architecture.js";
import { sourcesOf } from "../airborne/sources.js";

const origin=14*960,base=origin-80;
const heat={power:.056,bedPower:.11,cx:.32,cy:.61,spreadX:.17,spreadY:.22,exhaust:.18};
const bay=firebox=>({scene:14,origin,firebox});
test("a shifting charge moves the light over the stage while cinders leave the upper throat",()=>{
  const room=bay(heat),sources=t=>lightsInView({scene:14,locations:[room],time:t},base);
  const first=sources(4),second=sources(21);
  assert.deepEqual(first[0].lamp,second[0].lamp,"the optical field alone owns the fire's flicker");
  const nozzle=heatPlume(first[0]),cinder=sourcesOf([room],{x:base,w:960}).find(s=>s.kind==="cinder");
  assert.ok(nozzle[1]+18<first[0].lamp[1]);
  assert.ok(Math.abs(cinder.x-base-nozzle[0])<1.3 && Math.abs(cinder.y+3-nozzle[1])<.01);
  assert.deepEqual(heatPlume(first[1]).slice(2),[0]);
  const east=houseFixtures(bay({...heat,cx:.78,spreadX:.26}))[0];
  assert.ok(east.lamp[0]+80>first[0].lamp[0]+35 && east.shape[0]>first[0].shape[0]*1.35);
  assert.deepEqual(houseFixtures(bay({...heat,power:0}))[1],houseFixtures(room)[1]);
});
test("a dark receiver makes no coal sound, and the working furnace can be heard through the landing",()=>{
  const quiet=bay({...heat,power:0,bedPower:0,exhaust:0});
  assert.equal(hearCoals([quiet],origin+80),null);
  quiet.grateFire={...heat};
  const grate=hearCoals([quiet],origin+65);
  assert.ok(grate.x>origin+82 && grate.x<origin+86);
  const copper=hearCoals([bay(heat)],origin-75);
  assert.ok(copper.x>origin+145 && copper.gain>grate.gain*2);
  assert.equal(hearCoals([bay(heat)],origin+1500),null);
});
