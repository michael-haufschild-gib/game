import { RainCourt } from "../../circles/03-gluttony/rain-gallery/attendance.js";
import { currents, reaches } from "./rivers.js";
import { movingFloor } from "../../game/journey/rides.js";

const roomWidth=960;
const pitch=Math.PI*2/12;

export class RiverMotion {
  constructor(wasm) {
    this.w=wasm;
    this.time=0;
    this.court=new RainCourt(wasm);
    this.active=false;
    this.previous=new Map();
    wasm.river_reset?.();
  }

  field() {
    if(!this.active)return undefined;
    const w=this.w;
    if(this.view?.buffer!==w.memory.buffer)this.view=new Float32Array(w.memory.buffer,w.river_field(),w.surface_count()*w.surface_rows());
    return this.view;
  }

  press(scene,x,depth,effort) {
    this.w.river_press(scene*roomWidth+x,depth,effort);
  }

  current(scene,dt) {
    for(const [x,depth,period,force] of currents.get(scene)??[]) {
      const prior=this.time+x*.023;
      if(Math.floor(prior/period)!==Math.floor((prior+dt)/period))this.press(scene,x,depth,force);
    }
  }

  machinery(j,scene) {
    const w=this.w;
    if(scene===29) {
      for(const [i,x] of [[2,226],[3,772]]) {
        const angle=w.prop(i,3), blade=Math.floor(angle/pitch),last=this.previous.get(i);
        if(last!==undefined && blade!==last)this.press(scene,x,94,12+26*w.meter(i+2));
        this.previous.set(i,blade);
      }
    }
    if(scene===28) {
      const deck=movingFloor(w,scene);
      if(!deck)return;
      const x=(deck.left+deck.right)*.5-scene*roomWidth;
      const last=this.previous.get("keel")??x;
      if(Math.abs(x-last)>=5) {
        this.press(scene,x+Math.sign(x-last)*22,84,Math.min(30,Math.abs(x-last)*2.6));
        this.previous.set("keel",x);
      } else if(!this.previous.has("keel"))this.previous.set("keel",x);
    }
    if(scene===51)this.ink(j);
  }

  ink(j) {
    const action=j.input.action;
    const submerged=action?.room===51 && action.held && action.id<2 && action.drive.y+29>365;
    if(!submerged){this.previous.delete("paper");return;}
    const y=action.drive.y,last=this.previous.get("paper")??y-3;
    if(Math.abs(y-last)<2)return;
    this.press(51,action.id?687:545,85,Math.min(18,Math.abs(y-last)*3.2));
    this.previous.set("paper",y);
  }

  tick(j,dt) {
    if(!this.w.river_follow)return;
    const areas=j.trail.visible().filter(scene=>scene===14 || reaches.has(scene));
    if(!areas.includes(14))this.court.present=false;
    if(!areas.length) {
      if(this.active){this.w.river_reset();this.previous.clear();}
      this.active=false;
      return;
    }
    this.active=true;
    this.w.river_follow(j.trail.camera);
    const home=j.rooms.active;
    for(const scene of areas){
      this.current(scene,dt);
      j.rooms.select(scene);
      if(scene===14)this.court.step(dt);
      this.machinery(j,scene);
    }
    j.rooms.select(home);
    this.w.river_tick(dt);
    this.time+=dt;
  }
}
