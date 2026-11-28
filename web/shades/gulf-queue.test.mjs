import assert from "node:assert/strict";
import test from "node:test";
import { queueWalk,stone,viewAge } from "./gulf-queue-walk.js";
import { supportPair } from "./gulf-queue-family.js";

const picture=[-20,-6,527,337];
const people=(t,open=false,extra={})=>queueWalk({lowerRowNamed:open,...extra},picture,t);
const limbs=p=>[p.near,p.far];
const two=(t,open)=>people(t,open).slice(6,8);
const span=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
test("the queue settles both shoes on the sloping masonry and a supporting heel stays on one stone during the stride",()=>{
  const still=people(14),late=people(52);
  assert.deepEqual(still,late);
  for(const p of still)for(const f of limbs(p)){
    assert.equal(f.y,stone(picture,f.x));assert.equal(f.tip,stone(picture,f.toe));
  }
  const [a,b]=[2.30,2.37].map(t=>two(t,false)[0]);
  const supports=limbs(a).filter((f,i)=>f.rise===0 && limbs(b)[i].rise===0);
  assert.ok(b.x-a.x>.25 && supports.length>0);
  for(const f of supports)assert.deepEqual(f,limbs(b).find(g=>g.back===f.back));
  const walk=Array.from({length:80},(_,i)=>two(1+i/40,false)[0]);
  assert.ok(Math.max(...walk.map(p=>p.near.rise))<.5 && Math.max(...walk.map(p=>p.far.rise))>1.72);
});

test("a turned daughter receives the father's wrist over yielding knees and takes him out through the open row in order",()=>{
  const closed=two(15,false),brace=supportPair(closed,false);
  const depart=two(4,true),away=supportPair(depart,true);
  assert.ok(brace.turned===1 && away.turned===0 && brace.b.neck[0]<closed[1].x && away.b.neck[0]>depart[1].x);
  assert.ok(brace.b.hip[1]-(closed[1].y-.39*closed[1].height)>.9);
  for(let i=0;i<=600;i++){
    const group=people(i/10,true),pair=supportPair(group.slice(6,8),true);
    assert.ok(group.slice(1).every((p,k)=>p.x-group[k].x>10));
    assert.ok(span(pair.arm[2],pair.support[2])<1e-6);
    assert.ok(span(pair.arm[0],pair.wrist)>2.6 && span(pair.support[0],pair.wrist)>2.6);
  }
  assert.ok(people(60,true).slice(6,8).every(p=>p.x>435));
});

test("the bell draws attention without admitting the row and a quiet cold return reads the saved admission",()=>{
  const held=two(18,false),after=people(18,false,{houseCall:{afterStrike:1.15}}).slice(6,8);
  assert.ok(after.every((p,i)=>p.beat>.95 && p.x===held[i].x));
  const quiet={reducedMotion:true};
  assert.deepEqual(people(0,false,quiet),people(80,false,{...quiet,houseCall:{afterStrike:.8}}));
  const admitted=people(0,true,quiet);
  assert.deepEqual(admitted,people(80,true,quiet));
  assert.ok(admitted[6].x-held[0].x>30 && admitted[7].near.rise===0);
  const context={};
  assert.equal(viewAge(context,{time:240,lowerRowNamed:true}),0);
  assert.equal(viewAge(context,{time:270,lowerRowNamed:true}),30);
});
