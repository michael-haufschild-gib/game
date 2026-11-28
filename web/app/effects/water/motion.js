import { workshops } from "./machines.js";
import { kitchens } from "./kitchens.js";
import { outbuildings } from "./outbuildings.js";
import { wetPart } from "./vessel.js";

const primary=new Map([...workshops,...kitchens]);
const sites=new Set([...primary.keys(),...outbuildings.keys()]);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function instrument(w){
  return {m:i=>w.meter(i),x:i=>w.prop(i,1),y:i=>w.prop(i,2),idOf:kind=>{
    for(let i=0,n=w.count();i<n;i++)if(w.prop(i,0)===kind)return i;
    return undefined;
  }};
}
function contactChanges(w,key,current,previous,width){
  let rise=0;
  for(const [i,point] of current.entries()){
    rise+=point.area/width;
    const old=previous[i]??point;
    const size=(point.area-old.area)/width;
    w.basin_pulse(key,point.at,size*3);
    const slide=(point.at-old.at)*Math.min(point.area,old.area)/width;
    if(slide){w.basin_pulse(key,point.at+.09,slide*2);w.basin_pulse(key,point.at-.09,-slide*2);}
  }
  return rise;
}
function moveVessel(w,k,grid,prior,dt){
  if(!grid.moving || dt===0)return 0;
  const dx=grid.left-prior.left;
  const speed=clamp(dx/dt,-320,320);
  const delta=clamp(speed-prior.speed,-150,150)*.013;
  w.basin_pulse(k,.07,delta);w.basin_pulse(k,.93,-delta);
  return speed;
}
export class LocalBasins{
  constructor(w){this.w=w;this.history=new Map();this.rooms=new Map();w.basin_reset?.();}
  update(j,scene,dt){
    if(!this.w.basin_step || !(dt>=0) || !sites.has(scene))return;
    const q=instrument(this.w);
    const machines=primary.get(scene)?.(q)??[];
    if(scene!==0 && q.m(3))for(const tank of machines){tank.rate=0;tank.jets=[];}
    const cells=[...machines,...(outbuildings.get(scene)?.(q,j,scene)??[])];
    const fields=[];
    for(const grid of cells)fields[grid.slot]=this.updateVessel(scene*8+grid.slot,grid,dt,j.wet.clock);
    this.rooms.set(scene,fields);
  }
  updateVessel(key,grid,dt,time){
    const w=this.w,width=grid.right-grid.left;
    const contacts=grid.contacts.map(obj=>wetPart(grid,obj));
    const current={left:grid.left,depth:grid.depth,speed:0,contacts,time};
    const last=this.history.get(key);
    const absent=last && time-last.time>.15;
    if(absent)this.quieten(key,width,grid.depth,time-last.time);
    const prior=absent ? current : last??current;
    const physicallyDisplaced=contactChanges(w,key,contacts,prior.contacts,width);
    current.speed=moveVessel(w,key,grid,prior,dt);
    const rise=grid.displaces?physicallyDisplaced:0;
    const depth=grid.depth+rise;
    const jets=grid.jets??[];
    w.basin_pulse(key,grid.inlet,(grid.depth-prior.depth)*.88);
    for(const [where,rate] of [[grid.inlet,grid.rate],...jets])w.basin_pulse(key,where,rate*dt*4.2);
    w.basin_step(key,width,depth,dt);
    this.history.set(key,current);
    return {key,rise,label:grid.label,depth};
  }
  quieten(key,width,depth,elapsed){
    if(elapsed>5){this.w.basin_step(key,width,0,.01);return;}
    for(let left=elapsed;left>0;left-=.1)this.w.basin_step(key,width,depth,Math.min(left,.1));
  }
  profile(j,scene){
    if(!this.rooms.has(scene) && sites.has(scene) && this.w.basin_step){
      // A newly opened or restored bay has real water before its first tick.
      // Read its retained apparatus without transferring the operating hand.
      const previous=j.rooms.active;
      j.rooms.select(scene);
      try{this.update(j,scene,0);}finally{j.rooms.select(previous);}
    }
    return this.rooms.get(scene)?.map(item=>{
      const ptr=this.w.basin_profile(item.key);
      const height=ptr?new Float32Array(this.w.memory.buffer,ptr,this.w.basin_cells()):null;
      return {...item,height};
    });
  }
}
