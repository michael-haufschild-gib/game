// Pool widths and free surfaces belong to the traversable stage, including a
// second span across a seam. A raised gunwale shields cloth inside its hull.
import { dryAt } from "../../../scenery/terrain/dry-passage.js";
import { dressSilvio } from "../wardrobe/custody.js";
export function nearby(trail,x){
  const lo=trail.sceneAt(x-67),hi=trail.sceneAt(x+67),pools=[];
  for(let scene=lo;scene<=hi;scene++){
    for(const span of trail.terrain(scene)){
      if(span.kind===4 && span.left<x+67 && span.right>x-67)pools.push(span);
    }
  }
  return pools;
}
export function cover(j,s,pools){
  const cache=new Map(),sole=s.locomotion;
  return (x,y)=>{
    if(sole.supportScene>=0 && x>=sole.deckLeft && x<=sole.deckRight)return 0;
    const pool=pools.find(p=>x>=p.left && x<p.right);
    if(!pool || dryAt(x))return 0;
    const bin=Math.floor(x/4),key=pool.left*65536+bin;
    let line=cache.get(key);
    if(line===undefined){line=j.wet.heightAt(bin*4+2,pool.waterline);cache.set(key,line);}
    return Math.max(0,Math.min(1,(y-line)/2));
  };
}
export function wearer(j,guide,dt){
  const x=guide?j.guide.x:j.trail.x,scene=j.trail.sceneAt(x);
  const locomotion=guide?j.guide.locomotion():j.trail.locomotion();
  const action=guide?null:working(j);
  const s={scene,actorX:x-scene*960,actorWorldX:x,floorY:guide?j.wasm.guide_get(1):j.floorY,
    facing:action?.facing??(guide?j.wasm.guide_get(5):j.trail.facing),dt,action,locomotion,terrain:j.trail.terrain(scene)};
  if(guide){s.drama={players:[],objects:[]};dressSilvio(j,s);}
  return s;
}
function working(j){
  const run=j.input.action;
  if(!run)return j.hands.waterPose();
  const previous=j.rooms.active;
  j.rooms.select(run.room);
  try{return run.pose();}finally{j.rooms.select(previous);}
}
