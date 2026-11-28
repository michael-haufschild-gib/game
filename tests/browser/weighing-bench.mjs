import assert from "node:assert/strict";
import { enter } from "../../web/app/game/testing/gestures-fixture.mjs";
import { frame,mount } from "./checkpoint-stage.mjs";
import { rail,readBench,standBack,takeSlip,transfer,until,watchBalance } from "./weighing-touch.mjs";

function supported(s){
  for(const [id,pan,foot] of [[3,0,14],[4,1,17]]){
    const load=s.props[id],dish=s.props[pan];
    assert.equal(load.state,2,"A load on the work bench cannot serve as a weighing");
    assert.ok(Math.abs(load.x-dish.x)<.2 && Math.abs(load.y+foot-dish.y-13)<.2,
      "Both objects must bear on their own moving pan "+JSON.stringify({load,dish}));
  }
  const [box,,slip]=s.props.slice(3);
  assert.ok(Math.abs(box.x-12-38*s.drawer-slip.x)<.2 && Math.abs(slip.y-box.y-7)<.2,
    "The grip must travel with the physical drawer "+JSON.stringify({box,slip,drawer:s.drawer}));
}
async function photograph(page,client,folder,name){
  await standBack(page,client);
  const data=await page.evaluate(async()=>(await import("../tests/browser/weighing-pixels-probe.mjs")).loadedBench());
  for(const [part,load] of [[data.left,"box"],[data.right,"lower"]]){
    const counts=part.counts;
    assert.ok(counts[load]>60 && counts.pan>55,"Both charged surfaces must reach the projector "+JSON.stringify(data));
    assert.ok(part.deepest>=-6 && part.deepest<=3 && part.contactWidth>3,
      "The visible foot must meet visible bronze "+JSON.stringify(data));
  }
  assert.ok(data.right.counts.middle>18 && data.right.counts.upper>22,
    "The three kitchen vessels must retain their distinct exposed walls "+JSON.stringify(data));
  for(const grip of [...data.ears,data.thumb])assert.ok(grip.area>3 && grip.nearest<5,
    "Both outboard ears and the receipt tongue must be painted at their actual reachable grips "+JSON.stringify(data));
  await frame(page,folder,name);
  return data;
}
const quiet=s=>Boolean(s && s.settled && s.props.every(p=>p.state!==1));
async function biasedOpening(page,client,folder){
  const begin=await readBench(page);
  assert.ok(begin.props[3].state===2 && begin.props[4].state===0 && !begin.zero && !begin.honest && !begin.read);
  const changed=await rail(page,client,1,557);
  assert.ok(changed.props[1].x>begin.props[1].x+8 && changed.props[3].state===2,
    "Pulling the starboard bronze ear must alter the arm while leaving the patrons’ load seated "+
    JSON.stringify({before:begin.props[1],after:changed.props[1],box:changed.props[3]}));
  await transfer(page,client,4,1);
  const open=await until(page,()=>{
    const s=globalThis.weighingBench();return s.settled && s.drawer>.4 && s.props[5].touch;
  },null,"The biased arm must raise the drawer into reach");
  supported(open);
  assert.deepEqual([open.honest,open.equal,open.tare,open.zero,open.read],[0,0,0,0,0]);
  const pixels=await photograph(page,client,folder,"the-box-opens-on-an-unequal-purchase");
  const refused=await takeSlip(page,client);
  assert.ok(!refused.read && !refused.found && !refused.honest &&
    Math.abs(refused.x-refused.props[5].x)<73,"The reachable slip must be refused at Mara’s own hand "+JSON.stringify(refused));
  return {pixels,line:refused.line};
}
async function emptyComparison(page,client){
  await transfer(page,client,3,null);await transfer(page,client,4,null);
  const port=await rail(page,client,0,355);
  assert.ok(473-port.props[0].x>106,"The port ear must carry its own empty dish outward");
  await rail(page,client,1,591);await rail(page,client,2,481.4);
  const matched=await until(page,()=>{
    const s=globalThis.weighingBench();return s.zero && s.equal && s.tare && s.settled;
  },null,"Two genuinely empty pans must establish the datum");
  assert.ok(quiet(matched) && matched.props[3].state===0 && matched.props[4].state===0);
  assert.ok(matched.drawer===0 && !matched.honest && !matched.read && !matched.props[5].visible);
}
async function honestOpening(page,client,folder){
  await emptyComparison(page,client);
  await transfer(page,client,3,0);
  await until(page,()=>Boolean(globalThis.weighingBench().settled),null,"The solitary box must settle before the bowls land");
  await transfer(page,client,4,1);
  const compared=await until(page,()=>{
    const s=globalThis.weighingBench();return s.honest && s.settled && s.props[5].touch;
  },null,"The honest comparison must survive release");
  supported(compared);
  assert.ok(quiet(compared) && compared.zero && compared.equal && compared.tare && !compared.found && !compared.read);
  const pixels=await photograph(page,client,folder,"neris-three-vessels-against-the-patrons-box");
  const signed=await takeSlip(page,client);
  assert.ok(signed.read && signed.found && Math.abs(signed.x-signed.props[5].x)<73,JSON.stringify(signed));
  return {pixels,line:signed.line};
}

export async function weighingBenchPortrait(page,folder){
  await watchBalance(page);
  const g=await enter(21);
  await mount(page,{...g.play.save(),browsing:true},21,494);
  await until(page,()=>Boolean(globalThis.weighingBench?.()),null,"The actual native weighing house must be live");
  const client=await page.context().newCDPSession(page);
  try{
    await standBack(page,client);
    const refused=await biasedOpening(page,client,folder);
    const received=await honestOpening(page,client,folder);
    await page.reload();
    const restored=await until(page,()=>Boolean(globalThis.weighingBench?.()?.read &&
      globalThis.document.querySelector("#projection")?.dataset.renderer==="WebGPU"),null,"The signed public account must reopen");
    supported(restored);
    assert.ok(restored.honest && restored.found && restored.props[5].visible && !restored.props[5].touch && restored.drawer>=13.5/38);
    assert.notEqual(received.line,refused.line,"Taking the receipt and having it refused must produce different accounts");
    console.log("Two purchases, two visible load feet and the public account after reopening",{refused,received,drawer:restored.drawer});
  }finally{await client.detach();}
}
