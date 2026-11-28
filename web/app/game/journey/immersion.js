import { wetStage } from "../../scenery/plates/places.js";
import { waterlineAt } from "./ground.js";
import { bound, ROOM } from "./trail.js";

const massive = new Set([0,8,9,13,14,205,206,207,229,305,306,313,328,412,601,607,619,812]);
const paper = new Set([3,203,209,215,223,227,231,304,421,423,510,515,522,526,529,
  700,704,709,712,713,718,722,726,730,731,802,821,822,823,826,828,834,839]);

function extent(kind) {
  if (massive.has(kind)) return 13;
  return paper.has(kind) ? 4 : 8;
}

function measurement(j,scene,id) {
  const w=j.wasm;
  const x=w.prop(id,1),y=w.prop(id,2),worldX=scene*ROOM+x;
  const half=extent(w.prop(id,0));
  if (scene===22 && id<2) {
    for (const vessel of [4,5]) {
      if (Math.abs(x-w.prop(vessel,1))<37) {
        const line=w.prop(vessel,2);
        return {worldX,y,line,pool:null,half,depth:bound(y+half-line,0,2*half)};
      }
    }
  }
  const pool=waterlineAt(j.trail,worldX);
  const line=pool ?? j.wet.surfaceY;
  const liquid=Number.isFinite(pool) || wetStage(j.trail.sceneAt(worldX));
  const depth=liquid ? bound(y+half-j.wet.heightAt(worldX,line),0,2*half) : 0;
  return {worldX,y,line,pool,half,depth};
}

function wave(j,point,force) {
  if (point.pool===null) return;
  const y=j.wet.heightAt(point.worldX,point.line)+Math.min(7,point.depth*.45);
  j.wet.touch(point.worldX,y,force,point.pool);
}

function push(j,record,next) {
  const old=record.previous;
  const immersion=next.depth-old.depth;
  const lateral=Math.abs(next.worldX-old.worldX)*Math.min(1,next.depth/next.half);
  const entered=next.depth>1 && old.depth<=1,exited=old.depth>1 && next.depth<=1;
  record.impulse+=immersion+lateral*0.24;
  if (Math.abs(record.impulse)>=2.0 || entered || exited) {
    const at=next.depth>0 ? next : old;
    const contact=entered ? 3 : Number(exited)*-3;
    const force=bound(record.impulse*next.half*.24+contact,-25,25);
    wave(j,at,force);
    record.impulse=0;
  }
  if (!(entered || exited) || record.cooldown>0) return;
  const at=entered ? next : old;
  j.notify({type:"water",waterSource:"load",worldX:at.worldX,strength:Math.min(29,2+next.half*1.35)});
  record.cooldown=.48;
}

export class Immersions {
  constructor() {this.loads=new Map();}

  sample(j,scene,dt) {
    const action=j.input.action;
    const carried=action?.room===scene && action.mode==="carry" && action.held;
    if (carried) this.follow(j,scene,action.id);
    const record=this.loads.get(scene);
    if (!record) return;
    const next=measurement(j,scene,record.id);
    record.cooldown=Math.max(0,record.cooldown-dt);
    const moved=Math.hypot(next.y-record.previous.y,next.worldX-record.previous.worldX)>0.001;
    if (moved) push(j,record,next);
    record.still=moved || carried ? 0 : record.still+dt;
    record.previous=next;
    if (record.still>0.65) this.loads.delete(scene);
  }

  follow(j,scene,id) {
    if (this.loads.get(scene)?.id===id) return;
    this.loads.set(scene,{id,previous:measurement(j,scene,id),still:0,cooldown:0,impulse:0});
  }
}
