const EDGE=20*960+228;
const keys=["shoe","tilt","spin","place","fed","cups","path","speed","twist","proof",
  "rack","screen","ending","dinner","bite","sight","matched","course"];
const stored=15;
const originalPortion=[0,0,365,666,0,249,0,0,0,0];
export function inScullery(x){return x>=19*960+845 && x<=20*960+258;}
function passed(saved,frontier,status){
  if(!saved || frontier<20)return false;
  if(frontier>20 || status?.position>EDGE || status?.legacyBefore>=20)return true;
  const machine=saved.locations?.find(row=>row.scene===20)?.machine;
  return machine?.length===originalPortion.length && machine.some((v,i)=>v!==originalPortion[i]);
}
function install(w,data,frontier){
  if(data?.version!==1 || !Array.isArray(data.fields) || data.fields.length!==stored)return false;
  w.scullery_load_begin();
  for(const [i,v] of data.fields.entries()){
    if(!Number.isFinite(v) || !w.scullery_load_value(i,v))return false;
  }
  return Boolean(w.scullery_load_end(frontier));
}
function strike(j,voice,x,strength){
  j.notify({type:"scullery",voice,worldX:x,strength});
}
function contactSound(j,next,last){
  if(next.place===last.place && next.cups===last.cups && !(next.stopped && !last.stopped))return;
  const x=next.place===3?20*960+30:19*960+(next.stopped?919:829);
  strike(j,"bowls",x,.4);
  j.store();
}
export class Scullery {
  constructor(w,saved,frontier,status){
    this.w=w;
    if(!w.scullery_reset)return;
    w.scullery_reset();
    const loaded=install(w,saved?.scullery,frontier);
    this.prior=Boolean(passed(saved,frontier,status) && (!loaded || saved.scullery.prior===true));
    this.last=this.trace();
  }
  trace(){
    const f=this.w.scullery_saved;
    return {place:f(3),cups:f(5),proof:f(9),screen:f(11),ending:f(12),stopped:f(3)===2 && f(6)>=.5899};
  }
  save(){
    if(!this.w.scullery_saved)return undefined;
    return {version:1,fields:keys.slice(0,stored).map((_,i)=>this.w.scullery_saved(i)),prior:this.prior};
  }
  gate(){return this.prior || !this.w.scullery_get || this.w.scullery_saved(12)?Infinity:EDGE;}
  snapshot(scene){
    if(!this.w.scullery_get || (scene!==19 && scene!==20))return null;
    return Object.fromEntries(keys.map((key,i)=>[key,this.w.scullery_get(i)]));
  }
  tick(j,dt){
    if(!j.started || !this.last || (j.scene!==19 && j.scene!==20))return;
    this.w.scullery_step(dt);
    const next=this.trace(),last=this.last;
    contactSound(j,next,last);
    if(Math.abs(next.screen-last.screen)>.09)strike(j,"linen",20*960+164,.48);
    if(next.proof!==last.proof)j.store();
    if(next.ending!==last.ending){
      j.drama.limit(j);j.store();
      strike(j,"bowls",20*960+202,.63);
    }
    this.last=next;
  }
  threshold(j){
    if(j.trail.gate!==EDGE || j.scene!==20)return "";
    const s=this.snapshot(20);
    if(!s.proof)return "The inspector has drawn an empty lower bench. At the far side of the cloth Livia sets down a dish. Its foot rocks in one dent and lies almost flat in another.";
    if(!s.sight)return "The inspector stays with the hatch. Livia turns toward the stay under the rack, then toward the drying screen. “She can look where I work. I have hands enough.”";
    return "A man waits with a crust held shut in his fingers. The next helping stands on the sill beside him.";
  }
}
