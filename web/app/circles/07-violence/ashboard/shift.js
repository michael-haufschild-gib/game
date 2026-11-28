const origin=42*960,fields=16;
const names=["phase","x","pace","motion","wedge","bypass","angle","stain","film","toe","attempt","offer",
  "testing","beamX","beamY","beamAngle","floor","foot","lifting","water","duck"];
function restore(w,save,frontier){
  const r=save?.ashboard;
  if(r?.version!==1||!Array.isArray(r.fields)||r.fields.length!==fields||!r.fields.every(Number.isFinite))return;
  w.ashboard_load_begin();
  for(const [i,n] of r.fields.entries())if(!w.ashboard_load_value(i,n))return;
  w.ashboard_load_end(frontier);
}
function sound(j,voice,worldX,strength){
  j.notify({type:"ashboard",voice,worldX,strength});
}
function transition(j,from,to){
  if(from===0&&to===1)sound(j,"knuckle",origin+692,.64);
  if(from===4&&to===5)sound(j,"knuckle",44*960+790,.42);
  j.store();
}
export class AshBoard{
  constructor(w,saved,frontier){
    this.w=w;
    if(w.ashboard_reset){w.ashboard_reset();restore(w,saved,frontier);}
  }
  save(){
    const w=this.w;
    if(!w.ashboard_saved)return undefined;
    return {version:1,fields:Array.from({length:fields},(_,i)=>w.ashboard_saved(i))};
  }
  tick(j,dt){
    const w=this.w;
    if(!j.started||!w.ashboard_step||j.scene<41||j.scene>46)return;
    const phase=w.ashboard_read(0),before=w.ashboard_read(18);
    w.ashboard_step(dt,j.trail.x,j.trail.frontier);
    const next=w.ashboard_read(0);
    if(!before&&w.ashboard_read(18)&&j.scene===44)sound(j,"sole",44*960+823,.43);
    if(phase!==next)transition(j,phase,next);
  }
  snapshot(scene){
    const w=this.w;
    if(scene<42||scene>45||!w.ashboard_read)return null;
    const version=w.ashboard_revision(),water=w.ashboard_read(19);
    if(this.version===version&&this.scenery.water===water)return this.scenery;
    const s=Object.fromEntries(names.map((key,i)=>[key,i===19?water:w.ashboard_read(i)]));
    s.under=w.ashboard_floor(s.x-8);s.over=w.ashboard_floor(s.x+8);
    this.version=version;this.scenery=s;
    return s;
  }
}
