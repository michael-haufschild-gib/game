import { outcome } from "./words.js";
const edge=26*960+254,width=28;
function resume(w,row,frontier){
  if(row?.version!==1||row.fields?.length!==width)return false;
  w.paytube_load_begin();
  for(const [i,v] of row.fields.entries())if(!Number.isFinite(v)||!w.paytube_load_value(i,v))return false;
  return Boolean(w.paytube_load_end(frontier));
}
function passed(frontier,status){
  if(frontier<26)return false;
  return frontier>26||status?.legacyBefore>=26||(status?.position>edge&&status.position<27*960);
}
const names=["opened","pad","impressions","account","ending","hood","flame","departing","landing","beam","lit",
 "dip","speed","wood","metal","sequence","voice","strength","sourceX","","copperX","copperY","copperState","tinX","tinY","tinState","busy","lampBay","unbuckled","stepDown","boxLight","","reject","beltX","beltY"];
export class PayTube{
  constructor(w,saved,frontier,status){
    this.w=w;if(!w.paytube_reset)return;
    w.paytube_reset();const row=saved?.paytube;
    const valid=resume(w,row,frontier);
    this.prior=Boolean(saved)&&passed(frontier,status)&&(!valid||row.prior===true);
    this.cache=this.signals();
  }
  signals(){return [2,3,4,8,10,15].map(this.w.paytube_get);}
  save(){
    if(!this.cache)return undefined;
    return {version:1,prior:this.prior,fields:Array.from({length:width},(_,i)=>this.w.paytube_saved(i))};
  }
  gate(){return !this.cache||this.prior||this.w.paytube_get(4)?Infinity:edge;}
  snapshot(scene){
    if(!this.cache||![25,26,29].includes(scene))return null;
    return Object.fromEntries(names.flatMap((s,i)=>s?[[s,this.w.paytube_get(i)]]:[]));
  }
  tick(j,dt){
    if(!this.cache||!j.started)return;
    if((j.scene<25||j.scene>29)&&!this.w.paytube_get(31))return;
    this.w.paytube_step(dt,Number(j.findings.has(25)),j.scene);
    const n=this.signals(),old=this.cache;
    if(n.every((v,i)=>v===old[i]))return;
    this.cache=n;
    if(n[5]!==old[5])this.sound(j);
    if(n[2]!==old[2]){j.line(outcome(n[2]));j.drama.limit(j);}
    if(n[1]!==old[1])j.line("Leda takes off the key belt. “I heard my own desk twice.” Sera puts the burnt wick in the middle of her saucer.");
    j.store();
  }
  sound(j){
    const f=this.w.paytube_get,voice=f(16)===1?"wood":"copper";
    j.notify({type:"paytube",voice,strength:f(17),worldX:25*960+f(18)});
  }
  threshold(j){
    if(j.trail.gate!==edge)return "";
    const f=this.w.paytube_get;
    if(!f(0))return "The call rod runs back to Leda’s box, under the private rail.";
    if(!f(2))return "Two little nibs hang over Sera’s empty saucer. One comes from the oak call, the other from the private drawer.";
    if(!f(3))return "The edges of the two windows have different scars. Sera will hold the felt still while Leda receives a returned round.";
    return "Leda has put her own marked penny and the box candle at Sera’s disposal. There is still a draught through the bare jamb.";
  }
}
