const width=13;
function restore(w,v,f){
  if(v?.version!==1||v.fields?.length!==width||!Array.isArray(v.fields))return false;
  w.gunwale_load_begin();
  if(!v.fields.every((x,i)=>Number.isFinite(x)&&w.gunwale_load_value(i,x)))return false;
  return Boolean(w.gunwale_load_end(f));
}
function picture(w){
  const v=Array.from({length:18},(_,i)=>w.gunwale_read(i));
  const [braced,seen,route,walk,after,water,slide,speed,heel,angular,wake,stroke,count,head,tail,event,revision,knock]=v;
  return {braced,seen,route,walk,after,water,slide,speed,heel,angular,wake,stroke,count,head,tail,event,revision,knock};
}
function report(j,s){
  const x=33*960+(s.event===1?-200:80)+s.slide;
  if([1,3].includes(s.event))j.notify({type:"scullery",voice:"linen",worldX:x,strength:.33+.28*s.wake});
  if(s.event===7 && s.route===2)creel(j,143);
  if([2,5,6].includes(s.event))j.notify({type:"reliefseat",voice:"loaded-oak",worldX:x,strength:.31});
  j.store();
}
function creel(j,x){j.notify({type:"gunwale",voice:"creel",worldX:33*960+x,strength:.46});}
export class Gunwale{
  constructor(w,saved,frontier){
    this.w=w;if(!w.gunwale_reset)return;
    w.gunwale_reset();this.touched=restore(w,saved?.gunwale,frontier);
    this.last=w.gunwale_read(16);this.loaded=w.gunwale_read(4)>.39;
  }
  guide(j){
    if(!this.w.gunwale_read || !j.started)return null;
    const offset=j.trail.x-33*960;
    if(offset < -240 || offset > 185)return null;
    return 32*960+(offset < -110?684:911);
  }
  save(){
    if(!this.touched)return undefined;
    return {version:1,fields:Array.from({length:width},(_,i)=>this.w.gunwale_read(i))};
  }
  snapshot(scene){
    if(!this.w.gunwale_read || (scene!==32 && scene!==33))return null;
    this.frame??=picture(this.w);return this.frame;
  }
  tick(j,dt){
    if(!this.w.gunwale_step || !j.started || (j.scene!==32 && j.scene!==33))return;
    if(j.rooms.known.has(32)&&j.scene===33)j.rooms.select(32);
    this.w.gunwale_step(dt);this.frame=null;
    const loaded=this.w.gunwale_read(4)>.39;
    if(loaded&&!this.loaded&&this.w.gunwale_read(2)===2)creel(j,113+this.w.gunwale_read(6));
    this.loaded=loaded;
    const revision=this.w.gunwale_read(16);
    if(this.last!==revision){
      this.last=revision;this.touched=true;report(j,this.snapshot(j.scene));
    }
  }
}
