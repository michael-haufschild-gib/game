import { area,cols,cuffEdge,names,rows } from "./seams.js";

const size=area*names.length;
const wool={uptake:2.7,drain:.48,dry:.020},leather={uptake:3.8,drain:.76,dry:.034};
function state(values){
  return Array.isArray(values)&&values.length===size&&values.every(n=>Number.isInteger(n)&&n>=0&&n<=255);
}
export class Fibres {
  constructor(saved,role){
    this.role=role;
    this.water=new Float32Array(size);this.runoff=new Float32Array(size);this.active=false;
    if(state(saved)){
      this.water.set(saved.map(n=>n/255));this.active=this.water.some(Boolean);
    }
  }
  save(){return this.active?Array.from(this.water,v=>Math.round(v*255)):null;}
  dry(dt){
    if(!this.active)return;
    for(let i=0;i<size;i++){
      const index=Math.floor(i/area),row=Math.floor(i%area/cols);
      this.absorb(i,row,0,dt,names[index]==="shoe"?leather:wool,cols);
    }
    this.drain();
  }
  absorb(i,row,depth,dt,cloth,down){
    const old=this.water[i],speed=this.role==="silvio"?1.12:1;
    // Free water runs away first. Capillary-held water lasts longest at the
    // doubled lower hem and the leather welt; the faces keep separate rates.
    const drip=Math.max(0,old-.53)*cloth.drain;
    const evaporation=cloth.dry*speed*(1-.31*row/(rows-1));
    const uptake=(1-old)*depth*cloth.uptake;
    const wet=Math.max(0,Math.min(1,old+dt*(uptake-(1-depth)*(drip+evaporation))));
    this.water[i]=wet<.001?0:wet;
    const next=downhill(i,down,this.role);
    if(next>=0)this.runoff[next]+=drip*(1-depth)*dt*.65;
  }
  drain(){
    this.active=false;
    for(let i=0;i<size;i++){
      this.water[i]=Math.min(1,this.water[i]+this.runoff[i]);
      this.runoff[i]=0;
      if(this.water[i]>.001)this.active=true;
    }
  }
  immerse(parts,s,mounts,cover,dt){
    for(const [i,mount] of mounts.entries()){
      const key=names[i],material=key==="shoe"?leather:wool;
      const sample=mount?projection(parts[key],mount,s,cover):()=>0;
      const down=gravity(mount);
      for(let cell=0;cell<area;cell++){
        const row=Math.floor(cell/cols),col=cell%cols;
        const skin=key==="hand" && beyondCuff(this.role,cell);
        this.absorb(i*area+cell,row,skin?0:sample(col,row),dt,material,down);
      }
    }
    this.drain();
  }
}
function gravity(mount){
  if(!mount)return cols;
  const along=Math.sin(mount.angle)*(mount.across??1),across=Math.cos(mount.angle);
  return Math.abs(along)>Math.abs(across)?Math.sign(along):Math.sign(across)*cols;
}
function beyondCuff(role,cell){
  return (Math.floor(cell/cols)+.5)/rows>cuffEdge(role,(cell%cols+.5)/cols);
}
function downhill(i,down,role){
  const next=i+down;
  if(Math.floor(next/area)!==Math.floor(i/area))return -1;
  if(Math.abs(down)===1 && Math.floor(i/cols)!==Math.floor(next/cols))return -1;
  if(names[Math.floor(i/area)]==="hand" && beyondCuff(role,next%area))return -1;
  return next;
}
function projection(part,mount,s,cover){
  const [bx,by,w,h]=part.box,[px,py]=part.pivot;
  const c=Math.cos(mount.angle)*mount.scale,sn=Math.sin(mount.angle)*mount.scale;
  const ax=s.actorWorldX+mount.at[0]*s.facing,ay=s.floorY+mount.at[1];
  return (col,row)=>{
    const u=(bx-px+w*(col+.5)/cols)*(mount.across??1),v=by-py+h*(row+.5)/rows;
    return cover(ax+(u*c-v*sn)*s.facing,ay+u*sn+v*c);
  };
}
