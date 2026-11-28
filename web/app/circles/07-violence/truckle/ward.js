import { casterCue } from "./words.js";
const width=12,rooms=new Set([45,46,49]);
function restore(w,save,frontier){
  if(save?.version!==1||!Array.isArray(save.fields)||save.fields.length!==width)return false;
  w.truckle_load_begin();
  if(!save.fields.every((v,i)=>Number.isFinite(v)&&w.truckle_load_value(i,v)))return false;
  return Boolean(w.truckle_load_end(frontier));
}
function picture(w){
  const fields=Array.from({length:19},(_,i)=>w.truckle_read(i));
  const [invited,x,purchase,speed,step,tea,spill,tether,route,rest,answer,calls,event,rev,front,back,rim,rear,dock]=fields;
  return {invited,x,purchase,speed,step,tea,spill,tether,route,rest,answer,calls,event,rev,front,back,rim,rear,dock,
    floor:offset=>w.truckle_floor(offset)};
}
function report(j,s){
  const worldX=46*960+s.x;
  if(s.event===2||s.event===8)j.notify({type:"truckle",voice:"rim",worldX:s.event===8?46*960-13:worldX,
    strength:s.event===8?.27:.37+.32*s.tea});
  casterCue(j,s);j.store();
}
export class Truckle{
  constructor(w,saved,frontier){
    this.w=w;if(!w.truckle_reset)return;
    w.truckle_reset();this.touched=restore(w,saved?.truckle,frontier);
    this.last=w.truckle_read(13);
  }
  save(){
    if(!this.touched)return undefined;
    const fields=Array.from({length:width},(_,i)=>this.w.truckle_read(i));
    if([4001,4003].includes(this.w.truckle_read(19))){fields[2]=fields[1];fields[3]=0;}
    return {version:1,fields};
  }
  snapshot(scene){
    if(!rooms.has(scene)||!this.w.truckle_read)return null;
    this.frame??=picture(this.w);return this.frame;
  }
  tick(j,dt){
    if(!this.w.truckle_tick||!j.started)return;
    if(!rooms.has(j.scene)&&(!this.touched||!this.w.truckle_read(20)))return;
    this.w.truckle_tick(dt);this.frame=null;
    const revision=this.w.truckle_read(13);
    if(revision!==this.last){
      this.touched=true;this.last=revision;report(j,this.frame??=picture(this.w));
    }
  }
}
