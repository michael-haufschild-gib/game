import assert from "node:assert/strict";
import test from "node:test";
import { freshJourney } from "../../../game/testing/gestures-fixture.mjs";
import { armPins,roofCompany } from "./blocking.js";
import { atShoulder,haul,lend,wait } from "./rehearsal.mjs";

function fingertips(p,near){
  const {touch}=armPins(p,near);
  return [p.x+p.face*(p.lean+touch[0]),p.y+p.dip+touch[1]];
}
function heels(p){return p.soles.map(([x,y])=>[p.x+p.face*x,p.y+y+1]);}
function close(a,b){assert.ok(Math.hypot(a[0]-b[0],a[1]-b[1])<.03,JSON.stringify({a,b}));}

test("the grounded woman under the canvas gives up its weight before the shovel moves, while Mina feels the returning clew",async()=>{
  const g=await atShoulder(),snapshot=()=>g.play.roofseam.snapshot(13);
  const wet=snapshot(),[tilde,mina]=roofCompany(wet);
  close(fingertips(tilde,false),[-52,wet.sill(-31)-94+42*wet.load]);
  close(fingertips(tilde,true),wet.hand);close(fingertips(mina,true),[84,386]);
  for(const p of [tilde,mina])for(const [x,y] of heels(p))assert.ok(Math.abs(y-wet.sill(x))<.03);
  const before=fingertips(mina,false);
  haul(g,true);wait(g,s=>s.load<.14&&s.landing>.2,"The wet roof never rose");
  const dry=snapshot(),[up,held]=roofCompany(dry),hem=dry.sill(-31)-94+42*dry.load;
  assert.ok(fingertips(up,false)[1]>hem+24);
  assert.ok(fingertips(held,false)[1]<before[1]-22);
  close(fingertips(held,false),[109.75,376-31*dry.haul+4]);close(fingertips(held,true),[84,386]);
});
test("the coal crosses the sill in Tilde’s actual grip with alternating planted heels, and Mina warms the bare hand away from the hot pan",async()=>{
  const g=await atShoulder(),j=g.play;
  haul(g,true);wait(g,s=>s.load<.14,"The shoulder was still carrying a load");lend(g);
  wait(g,s=>s.phase===4&&s.x<-30,"Tilde never left the west grate");
  const planted=new Set();let prev=null,travel;
  wait(g,s=>{
    if(s.phase!==4)return s.phase===7;
    const [p]=roofCompany(s),feet=heels(p);
    close(fingertips(p,true),s.scoop);
    if(prev && s.x>prev.x+.03)feet.forEach(([x,y],i)=>{
      if(Math.abs(x-prev.feet[i][0])<.015&&Math.abs(y-s.sill(x))<.02)planted.add(i);
    });
    prev={feet,x:s.x};
    if(!travel&&s.x>-17)travel=j.save();
    return false;
  },"Mina never received the heat");
  assert.deepEqual([...planted].sort(),[0,1]);
  const restored=await freshJourney(travel),s=restored.roofseam.snapshot(13);
  close(fingertips(roofCompany(s)[0],true),s.scoop);
  const lit=j.roofseam.snapshot(14),[carrier,baker]=roofCompany(lit);
  close(fingertips(carrier,true),lit.scoop);close(fingertips(carrier,false),fingertips(baker,true));
  close(fingertips(baker,false),[96,385]);
  assert.ok(Math.hypot(...fingertips(baker,true).map((v,i)=>v-lit.ember[i]))>14);
});
