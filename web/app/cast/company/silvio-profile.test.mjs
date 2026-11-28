import assert from "node:assert/strict";
import test from "node:test";
import { enter,freshJourney } from "../../game/testing/gestures-fixture.mjs";
import { polygonDistance } from "../../scenery/kit/shape-distance.js";
import { loadWardrobe } from "../costume/wardrobe/art.js";
import { silvioProfile } from "./silvio-profile.js";

function printLog(){
  let path=[],mask=null;
  const stack=[],ink=[];
  return {ink,save(){stack.push(mask);},restore(){mask=stack.pop();},
    beginPath(){path=[];},moveTo(x,y){path.push([x,y]);},lineTo(x,y){path.push([x,y]);},clip(){mask=[...path];},
    closePath(){},bezierCurveTo(){},scale(){},rotate(){},translate(){},stroke(){},fill(){},
    drawImage(image,...bounds){ink.push({image,bounds,mask});}};
}
async function withDamagedPortrait(run){
  const original=Object.getOwnPropertyDescriptor(globalThis,"Image");
  globalThis.Image=class{
    async decode(){
      if(this.src.pathname.endsWith("silvio-bare.webp"))throw new Error("unreadable portrait");
    }
  };
  try{await loadWardrobe();await run();}
  finally{
    if(original)Object.defineProperty(globalThis,"Image",original);
    else delete globalThis.Image;
  }
}
function reach(play,role){
  const room=play.snapshot(),mark=room.drama.marks.find(m=>m.role===role);
  assert.ok(mark,"Mara can reach the named person in this scene");
  const x=room.origin+mark.x;
  play.down(x,mark.y,7);play.up(x,mark.y);
  assert.equal(play.drama.exchange?.mark.id,mark.id);
  for(let i=0;i<1800 && play.drama.exchange;i++)play.tick(1/60);
  assert.equal(play.drama.exchange,null);
}
function drawn(room){
  const ctx=printLog(),sheet={};
  silvioProfile(ctx,{sheet},room,{shoulder:[0,-45]},[1,-51],-.14);
  const face=ctx.ink.find(draw=>draw.image===sheet);
  const hats=ctx.ink.filter(draw=>draw.image.src?.pathname.endsWith("silvio-cap.webp"));
  return {face,hats};
}

test("an unreadable bare portrait preserves Silvio's own face while the sole cap travels to Mara or rests beside the clerk's ledger",async()=>{
  await withDamagedPortrait(async()=>{
    const {play}=await enter(37);
    reach(play,"clerk");
    const owned=drawn(play.snapshot());
    assert.equal(owned.hats.length,1);
    assert.equal(owned.hats[0].mask,null,"the independent cap sits outside the face mask");
    reach(play,"silvio");
    const borrowed=await freshJourney(play.save()),before=borrowed.snapshot();
    assert.deepEqual(before.drama.objects.filter(o=>o.kind==="hat").map(o=>o.owner),["mara"]);
    const returned=drawn(before);
    assert.equal(returned.hats.length,0);
    assert.deepEqual(returned.face.bounds.slice(0,4),[51,139,367,290]);
    assert.equal(polygonDistance(365,210,returned.face.mask),0,"the original nose and front cheek remain");
    assert.ok(polygonDistance(94,243,returned.face.mask)>15,"the old brim over the ear is outside the printed cheek");
    reach(borrowed,"clerk");
    const left=await freshJourney(borrowed.save()),room=left.snapshot();
    assert.deepEqual(room.drama.objects.filter(o=>o.kind==="hat").map(o=>[o.owner,o.x,o.y]),[["clerk",80,370]]);
    assert.equal(drawn(room).hats.length,0);
  });
});
