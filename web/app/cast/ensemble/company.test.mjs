import assert from "node:assert/strict";
import test from "node:test";
import { REPERTORY } from "../../game/drama/repertory.js";
import { courtContact } from "../costume/shoes/court.js";
import { enter } from "../../game/testing/gestures-fixture.mjs";
import { Ensemble } from "./director.js";
import { floorAt } from "./floor.js";
import { wrist } from "./movement.js";

const ROLES=[[2,"usher",227],[6,"child",848],[7,"lover",766],[7,"tenor",581],
  [16,"neri",229],[20,"ada",878],[23,"carter",98],[37,"clerk",115],[29,"bina",274],
  [52,"printer",228],[58,"lucia",228]];
function measurements(area,role,x){
  const troupe=new Ensemble(),summary={min:Infinity,max:-Infinity,knee:0,plants:0};
  let last=null;
  for(let i=0;i<300;i++){
    const p=troupe.body(area,role,x,1,1);
    summary.min=Math.min(summary.min,p.x);summary.max=Math.max(summary.max,p.x);
    summary.knee=Math.max(summary.knee,p.dip);
    const heels=p.soles.map(([dx,dy])=>({x:p.x+dx*p.facing,y:p.y+dy+1}));
    for(const foot of heels){
      const wx=area.origin+foot.x;
      assert.ok(area.terrain.some(s=>[0,2].includes(s.kind)&&wx>=s.left&&wx<=s.right),role+" lost a footing at "+foot.x);
      assert.ok(foot.y<=floorAt(area.terrain,wx)+.04);
    }
    if(last&&Math.abs(last.x-p.x)>.1&&Math.abs(last.heel-heels[0].x)<.05)summary.plants++;
    last={x:p.x,heel:heels[0].x};troupe.tick(.085);
  }
  return summary;
}
test("eleven residents have a weight-bearing walking step and a separate work stroke on their real floors",async()=>{
  const {play}=await enter(63);
  for(const [scene,role,x] of ROLES){
    const area={scene,origin:scene*960,terrain:play.trail.terrain(scene)};
    const m=measurements(area,role,x);
    assert.ok(m.max-m.min>15&&m.knee>=3&&m.plants>2,role+" "+JSON.stringify(m));
  }
});
// Silvio walks with Mara's guide. The sill and the court's shoe lasts are
// fittings the stage dresses in place, so they have no footing to keep.
const performer=role=>role!=="silvio"&&role!=="sill"&&courtContact(role)===null;
test("each staged exchange stays on its footing through every turn and crouch",async()=>{
  const {play}=await enter(63);
  for(const scene of REPERTORY.keys()){
    const script=REPERTORY.get(scene);
    const area={scene,origin:scene*960,terrain:play.trail.terrain(scene),cast:script.cast};
    for(const [role,x] of Object.entries(script.cast)){
      if(!performer(role))continue;
      assert.ok(new Ensemble().body(area,role,x,1,1),script.id+" casts "+role+" without a part in the ensemble");
      const {min,max}=measurements(area,role,x);
      assert.ok(Number.isFinite(min)&&max>=min,script.id+" lost "+role);
    }
  }
});
function find(stage,role){return stage.drama.players.find(p=>p.role===role);}
function aligned(play,mark){
  const stage=play.snapshot(),p=find(stage,mark.role),hand=wrist(p.body);
  const prop=stage.drama.objects.find(o=>o.owner===p.role&&Math.abs(o.x-hand.x)<.02&&Math.abs(o.y-hand.y)<.02);
  const given=stage.drama.objects.find(o=>o.kind==="ticket"&&o.owner==="mara");
  assert.ok(prop||given,"The physical object must be at the offering hand or in Mara’s custody.");
  assert.ok(Math.hypot(hand.x-mark.x,hand.y-mark.y)<.03);
}
test("the moving usher holds his offered ticket from first touch through physical contact and keeps his footing",async()=>{
  const g=await enter(2),play=g.play;
  g.wait(2.7);
  const m=play.snapshot().drama.marks[0];aligned(play,m);
  const usher=find(play.snapshot(),m.role);
  play.down(g.origin+usher.x,usher.feetY-57*usher.scale,6);
  g.wait(.6);aligned(play,m);
  play.up(g.origin+usher.x,usher.feetY-57*usher.scale);
  let touched=false;
  for(let i=0;i<1200&&play.drama.exchange;i++){
    const ex=play.drama.exchange;
    if(!ex.applied)aligned(play,m);
    if(ex.phase==="reach"&&ex.progress>.94){
      const arm=ex.pose(play.trail);
      assert.ok(Math.hypot(arm.handWorldX-g.origin-m.x,arm.handY-m.y)<1);
      touched=true;
    }
    play.tick(1/60);
  }
  assert.ok(touched);
  assert.equal(play.drama.memory.gifts.get("ticket"),"mara");
  assert.equal(play.drama.exchange,null);
});
test("keyboard focus and reduced motion steady a moving child's actual reachable gift",async()=>{
  const g=await enter(2),j=g.play;
  const marks=()=>j.snapshot().drama.marks;
  for(let i=0;i<50&&j.input.focus!==marks()[0].id;i++)j.key("Tab");
  const focus=marks()[0];
  assert.equal(j.input.focus,focus.id);
  g.wait(1.2);aligned(j,focus);j.key("Enter");
  g.wait(5);
  j.drama.ensemble.reduced=true;
  const child=marks()[0];aligned(j,child);
  g.wait(5);aligned(j,child);
  g.tap(child.x,child.y);g.wait(6);
  assert.match(j.narrative,/work for it/u);
});
