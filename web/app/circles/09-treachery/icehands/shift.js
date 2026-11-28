const seam=59*960,count=16;
const keys=["side","trim","left","right","vl","vr","bruise","route","turn","walk","holder","transfer","rolling","nut","speed","calls",
  "event","revision","blueX","blueY","greyX","greyY","bluePalmX","bluePalmY","greyPalmX","greyPalmY","nutY"];

function recover(w,row,frontier){
  if(row?.version!==1 || !Array.isArray(row.fields) || row.fields.length!==count)return false;
  w.icehands_load_begin();
  if(!row.fields.every((v,i)=>Number.isFinite(v)&&w.icehands_load_value(i,v)))return false;
  return Boolean(w.icehands_load_end(frontier));
}
function knock(j,event){
  const working=event===3 || event===4 || event===5;
  const reach=working?15:event===8?1105:42;
  if(working)j.notify({type:"breakwater",voice:"flex",worldX:seam+reach,strength:event===3?.22:.36});
  if(event===8||event===9)j.notify({type:"truckle",voice:"rim",worldX:seam+reach,strength:.21});
  if(event===9 && Math.abs(j.trail.x-seam-42)<155)j.line("The walnut bumps her knuckle. She puts it to her ear and shakes it. Something still rattles inside.");
}
export class IceHands{
  constructor(w,saved,frontier){
    this.w=w;if(!w.icehands_reset)return;
    w.icehands_reset();this.touched=recover(w,saved?.icehands,frontier);
    this.revision=w.icehands_read(17);
  }
  save(){
    if(this.touched || this.w.icehands_read?.(17)>0)
      return {version:1,fields:Array.from({length:count},(_,i)=>this.w.icehands_save(i))};
  }
  tick(j,dt){
    const w=this.w;if(!j.started || !w.icehands_step)return;
    const active=j.scene>=58&&j.scene<=60;
    if(!active && !this.touched)return;
    const moving=w.icehands_read(7)>0 && w.icehands_read(9)<1093;
    if(!active && !moving && w.icehands_read(12)!==1 && !w.icehands_read(11))return;
    w.icehands_step(dt);this.frame=null;
    const revision=w.icehands_read(17);
    if(revision===this.revision)return;
    this.touched=true;this.revision=revision;knock(j,w.icehands_read(16));j.store();
  }
  snapshot(scene){
    const w=this.w;if(!w.icehands_read || ![56,58,59,60].includes(scene))return null;
    if((scene===56 || scene===60) && !w.icehands_read(7))return null;
    this.frame??=Object.fromEntries(keys.map((key,i)=>[key,w.icehands_read(i)]));
    return this.frame;
  }
  guide(j){
    if(!this.w.icehands_read?.(0) || Math.abs(j.trail.x-seam)>166)return null;
    return j.guide.x<seam?seam-155:seam+115;
  }
}
export function iceReflection(room){
  const s=room.icehands;
  if(!s?.route || s.walk<55)return "pair";
  return s.route===2?"grey":"empty";
}
