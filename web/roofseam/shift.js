const wing=14*960,width=19;
const names=["phase","setting","angle","speed","belly","spill","landing","x","velocity","effort","heat","soaked"];
function fields(w){
  return Array.from({length:width},(_,i)=>w.roof_read(i));
}
function restore(w,record,frontier){
  const row=record?.roofseam;
  if(row?.version!==1||row.fields?.length!==width||!Array.isArray(row.fields)||!row.fields.every(Number.isFinite))return;
  w.roof_load_begin();
  for(const [i,v] of row.fields.entries())if(!w.roof_load_value(i,v))return;
  w.roof_load_end(frontier);
}
function wetPool(j,water){
  const x=wing+152,y=j.wet.heightAt(x,432);
  j.wet.touch(x,y+1.5,Math.min(2.9,.5+water*17),432);
}
function passing(phase){return phase===2||phase===3||phase===4||phase===6;}
function heard(j){return j.findings.has(13)&&(j.drama.finished(13)||j.drama.cutover>13);}
function view(w){
  const s=Object.fromEntries(names.map((name,i)=>[name,w.roof_read(i)]));
  s.cells=Array.from({length:7},(_,i)=>w.roof_read(12+i));
  const p=i=>[w.roof_read(i),w.roof_read(i+1)];
  return {...s,load:w.roof_read(19),hand:p(20),scoop:p(26),floor:w.roof_read(24),haul:w.roof_read(25),
    ember:p(28),bearing:w.roof_read(30),sill:w.roof_sill};
}
export class RoofSeam{
  constructor(w,record,frontier){
    this.w=w;this.pending=0;this.picture=null;
    if(w.roof_reset){w.roof_reset();restore(w,record,frontier);}
  }
  save(){if(this.w.roof_read)return {version:1,fields:fields(this.w)};}
  rinse(j,nearby,dt){
    this.pending=nearby?this.pending+dt*this.w.roof_read(6):0;
    if(this.pending>=.09){wetPool(j,this.pending);this.pending=0;}
  }
  tick(j,dt){
    const w=this.w,x=j.trail.x-wing;
    if(!w.roof_step||!j.started)return;
    const before=w.roof_read(0);
    const nearby=x>=-375&&x<=465;
    if(!nearby&&!passing(before))return;
    const load=w.roof_read(19);
    w.roof_step(dt,Number(nearby&&heard(j)));
    if(!w.roof_read(0))return;
    this.picture=null;
    if(load>=.26&&w.roof_read(19)<.26)
      j.notify({type:"roofseam",voice:"cloth",worldX:wing-31,strength:.64});
    this.rinse(j,nearby,dt);
    if(before!==w.roof_read(0))j.store();
  }
  snapshot(scene){
    if((scene!==13&&scene!==14)||!this.w.roof_read?.(0))return null;
    this.picture??=view(this.w);
    return this.picture;
  }
}
