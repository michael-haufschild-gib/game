import assert from "node:assert/strict";

const circles=[
  ["I","Limbo","Drowned Bell"],["II","Lust","Flags That Lie"],["III","Gluttony","The Rain Supper"],
  ["IV","Greed","The Weighing House"],["V","Wrath","The Returning Oar"],["VI","Heresy","Daylight Burial"],
  ["VII","Violence","The Red River"],["VIII","Fraud","The Backward Shop Sign"],["IX","Treachery","The Frost Window"],
];
const mainKey="ninth-bell.journey";
const slot=i=>"ninth-bell.playtest.circle."+(i+1);
const raw=(page,key)=>page.evaluate(k=>globalThis.localStorage.getItem(k),key);

async function onStage(page,index){
  const [roman,name,title]=circles[index],caption="Circle "+roman+" · "+name+" / "+title;
  const live=page.locator('#theatre[data-ready="true"][data-started="true"]');
  try{await live.waitFor({timeout:15000});}
  catch(error){
    const status=await page.locator("#load").textContent();
    throw new Error("Could not enter "+page.url()+" ("+status+")",{cause:error});
  }
  assert.equal(await page.locator("#location").textContent(),caption,"The chosen link must open its first station at "+page.url());
}
async function select(page,index){
  const [roman,name]=circles[index];
  await page.getByRole("link",{name:roman+" · "+name,exact:true}).click();
  await onStage(page,index);
}
async function takeStep(page,key,arrow,x){
  await page.locator("#picture").focus();
  await page.keyboard.press(arrow);
  await page.waitForFunction(([k,target])=>{
    const saved=JSON.parse(globalThis.localStorage.getItem(k));
    return saved?.started && Math.abs(saved.actorWorldX-target)<1.8;
  },[key,x],{timeout:16000});
}
async function checkCircle(page,menu,index){
  const key=slot(index),scene=7*index;
  await select(page,index);
  if(index===3){
    // The first step is on the weigh-house landing. The second crosses onto
    // the slope and can only end here if the refresh restored the first one.
    await takeStep(page,key,"ArrowRight",scene*960+296);
    await page.reload();await onStage(page,index);
    await takeStep(page,key,"ArrowRight",scene*960+339);
  }
  await page.goto(menu);
  const bytes=await raw(page,key),r=JSON.parse(bytes);
  assert.ok(r?.started && r.version===2,"A public visit should save its own playable journey for circle "+(index+1));
  assert.equal(Math.floor(r.actorWorldX/960),scene,"The saved circle should open on its first station");
  assert.ok(r.locations.some(item=>item.scene===scene) && !r.findings.includes(scene),
    "The starter machine must exist with its evidence still to earn");
  return bytes;
}

export async function playtestEntry(page){
  const menu=new URL("playtest.html",page.url()).href;
  assert.equal(await page.locator("#theatre").getAttribute("data-started"),"false");
  await page.locator("#picture").focus();await page.keyboard.press("Enter");await onStage(page,0);
  await takeStep(page,mainKey,"ArrowLeft",210);
  await page.goto(menu);
  assert.equal(await page.getByRole("navigation",{name:"Sample a circle"}).getByRole("link").count(),9);
  const original=await raw(page,mainKey),kept=[];
  for(let i=0;i<circles.length;i++)kept.push(await checkCircle(page,menu,i));
  assert.equal(await raw(page,mainKey),original,"Opening all nine samples must preserve the main journey byte for byte");
  for(const [i,record] of kept.entries())assert.equal(await raw(page,slot(i)),record,"Each sample retains its own visit");
  await select(page,3);await takeStep(page,slot(3),"ArrowRight",21*960+382);
  await page.goto(menu);assert.equal(await raw(page,mainKey),original);
  await page.getByRole("link",{name:"Enter your main journey"}).click();await onStage(page,0);
  await takeStep(page,mainKey,"ArrowRight",253);
  console.log("Nine unsolved circle entries, separate saves, restored weigh-house movement and original Limbo walk");
}
