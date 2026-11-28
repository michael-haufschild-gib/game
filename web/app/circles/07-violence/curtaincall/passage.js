import { custodian } from "../../../scenery/practicals/prompt/custody.js";
const origin=46*960,edge=47*960+291,width=19;
const keys=["reel","seen","stayed","lift","handle","purchase","turn","speed","pin","lid","bruised","stroke","tip","failed",
  "ending","witness","offered","tipRate","near","far","blade","sweep","bearings","passage","coiled"];
function restore(w,row,frontier){
  if(row?.version!==1 || !Array.isArray(row.fields) || row.fields.length!==width)return false;
  w.curtain_load_begin();
  for(const [i,value] of row.fields.entries())if(!Number.isFinite(value)||!w.curtain_load_value(i,value))return false;
  return Boolean(w.curtain_load_end(frontier));
}
function prior(s,frontier,status){
  if(!s || frontier<47)return false;
  if(frontier>47 || status?.legacyBefore>=47)return true;
  return status?.position>edge && status.position<48*960;
}
const landed=["","Mara takes the iron's weight. The rope dresser swings her chest into the wing with its lid on. Her mate walks his end of the timber through the clear place.",
  "The lid lies across both cheeks. The wing carpenter walks a board over it. His mate hangs the coil above her open chest and keeps the hinge pin in her belt."];
export class CurtainCall{
  constructor(w,saved,frontier,status){
    this.w=w;if(!w.curtain_reset)return;
    w.curtain_reset();const ok=restore(w,saved?.curtaincall,frontier);
    this.prior=prior(saved,frontier,status) && (!ok || saved.curtaincall.prior===true);
    this.last=this.signal();
  }
  gate(){return !this.last || this.prior || this.w.curtain_saved(14)?Infinity:edge;}
  signal(){return [1,2,8,10,13,14,15].map(this.w.curtain_saved);}
  save(){
    if(!this.last)return undefined;
    return {version:1,prior:this.prior,fields:Array.from({length:width},(_,i)=>this.w.curtain_saved(i))};
  }
  snapshot(scene){
    if(!this.last||scene<46||scene>48)return null;
    return Object.fromEntries(keys.map((k,i)=>[k,this.w.curtain_get(i)]));
  }
  tick(j,dt){
    if(!this.last || !j.started || j.scene<46 || j.scene>48)return;
    const light=!j.promptDocked && custodian(j.drama)==="mara";
    if(!this.rested && j.scene===48 && j.findings.has(48))this.rested=Boolean(j.rooms.retainedMeter(48,3));
    this.w.curtain_step(dt,Number(light),Number(Boolean(this.rested)));
    const next=this.signal(),old=this.last;if(next.every((v,i)=>v===old[i]))return;
    this.changed(j,next,old);
    this.last=next;j.store();
  }
  changed(j,next,old){
    if(!old[3] && next[3])j.notify({type:"curtaincall",voice:"jamb",worldX:origin+1078,strength:.74});
    if(!old[4] && next[4])j.notify({type:"place",mode:"push",propKind:2309,worldX:origin+1140,load:.45});
    if(next[5]!==old[5]){j.line(landed[next[5]]);j.drama.limit(j);}
  }
  threshold(j){
    if(j.trail.gate!==edge || j.scene!==47)return "";
    const s=this.snapshot(47);
    if(s.seen!==3)return "The two scuppers still show the same cut in the drum. From the brake Mara could hear the near one taking water.";
    if(!s.stayed)return "The long stirrup hangs loose beneath the iron. A polished staple sits in the floor under it.";
    if(s.failed)return "The carpenter keeps his other hand under the test board. One end of the lid lifted where his weight came onto the other.";
    return "The carpenter has a dry hand out for the test board. Beyond him the property woman waits to see where she can put her coil.";
  }
}
