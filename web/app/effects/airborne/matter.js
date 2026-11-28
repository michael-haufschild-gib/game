import { advance } from "./motion.js";
import { localWind,sourcesOf,updraft } from "./sources.js";
import { surfaces } from "./surfaces.js";

const limit=100;
export class Matter {
  constructor(wasm,seed=89331){
    this.wasm=wasm;this.seed=seed;this.particles=[];this.budgets=new Map();
  }
  random(){
    this.seed=(Math.imul(1664525,this.seed)+1013904223)>>>0;
    return this.seed/4294967296;
  }
  emit(kind,x,y,options={}){
    if(this.particles.length>=limit)return;
    const seed=this.random()*6.2832,hot=kind==="cinder",rain=kind==="rain";
    this.particles.push({kind,x,y,age:0,seed,life:rain?5:6+this.random()*5,
      heat:hot?.8+.3*this.random():0,vx:hot?Math.sin(seed)*15:0,vy:hot?-37:rain?27:8,
      anchor:null,u:0,vertical:false,skip:null,...options});
  }
  feed(sources,dt){
    const next=new Map();
    for(const s of sources){
      let amount=(this.budgets.get(s.id)??this.random())+s.rate*dt;
      while(amount>=1){
        this.emit(s.kind,s.x+s.width*this.random(),s.y+(s.spread??0)*this.random(),{vertical:s.vertical===true});
        amount--;
      }
      next.set(s.id,amount);
    }
    this.budgets=next;
  }
  wet(edge,at,p){
    const strength=p.kind==="cinder"?.9:Math.min(5,Math.max(.8,Math.abs(p.vy)*.026));
    if(edge.kind==="vessel"){
      const u=(at.x-edge.wetLeft)/edge.wetWidth;
      this.wasm?.basin_pulse?.(edge.basin,u,strength*.42);
    }else this.wasm?.surface_disturb_at?.(at.x,0,strength);
  }
  update(state,view){
    if(state.reducedMotion){
      this.particles.length=0;this.budgets.clear();this.lastEdges=undefined;return;
    }
    const dt=Math.min(.125,Math.max(0,state.dt??0));
    if(!(dt>0))return;
    const rooms=state.locations??[state],byScene=new Map(rooms.map(r=>[r.scene,r]));
    const edges=surfaces(state,rooms,this.lastEdges);
    this.lastEdges=edges.byId;
    const sources=sourcesOf(rooms,view),fires=sources.filter(s=>s.kind==="cinder");
    this.feed(sources,dt);
    const impact=(e,at,p)=>this.wet(e,at,p);
    let count=0;
    for(const p of this.particles){
      const r=byScene.get(Math.floor(p.x/960));
      if(!r||p.x<view.x-92||p.x>view.x+view.w+92||p.y>551||p.y < -35)continue;
      advance(p,dt,localWind(r,p.x),edges,impact,updraft(p,fires));
      if(p.age<p.life)this.particles[count++]=p;
    }
    this.particles.length=count;
  }
}
