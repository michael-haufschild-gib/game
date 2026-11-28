const origin=38*960,edge=origin+894;
const names=["phase","views","side","load","silvioSeat","clerk","shoe","sworn","seatX","eyeX","eyeY",
  "lampClear","viewClear","oakTop","oakBase","intercept","oakX","lampX","chairClear","wickIntercept","handX","handY"];
function passed(saved,frontier,status){
  return Boolean(saved&&(status?.legacyBefore>38||status?.position>edge||frontier>38));
}
function reopen(w,saved,frontier,status){
  const old=passed(saved,frontier,status);
  const r=saved?.chairlight;
  if(r?.version!==1||r.fields?.length!==6||!r.fields.every(Number.isFinite))return old;
  if(frontier<38&&r.fields[0]!==0)return old;
  if(!w.chair_load(...r.fields))return old;
  return old&&r.prior===true;
}
export class ChairLight{
  constructor(w,saved,frontier,status){
    this.w=w;this.prior=true;this.beat=-1;
    if(w.chair_reset){w.chair_reset();this.prior=reopen(w,saved,frontier,status);}
  }
  save(){
    if(!this.w.chair_save)return;
    return {version:1,prior:this.prior,fields:Array.from({length:6},(_,i)=>this.w.chair_save(i))};
  }
  gate(){return this.prior||this.w.chair_read?.(0)>=3?Infinity:edge;}
  guide(j){
    if(j.scene!==38||!j.started)return null;
    const f=this.w.chair_read,phase=f?.(0);
    if(!phase)return null;
    const inChair=phase===1||(phase===2&&f(4)>.04);
    return origin+f(8)-(inChair?0:80);
  }
  tick(j,dt){
    if(!j.started||j.scene!==38||!this.w.chair_step)return;
    this.w.chair_step(dt,38,Number(j.drama.finished(41)||j.drama.cutover>41));
    const next=this.w.chair_save(0);
    if(next===this.beat)return;
    const phase=this.w.chair_read(0);
    if(phase===3&&this.beat>=0&&(this.beat&7)===2)
      j.line("The clerk sits where Silvio sat. The bar falls across the same four fingers. He lets his book lie shut.");
    this.beat=next;j.drama.limit(j);j.store();
  }
  snapshot(scene){
    const f=this.w.chair_read;
    if(!f||scene!==38)return null;
    return Object.fromEntries(names.map((key,i)=>[key,f(i)]));
  }
  threshold(j){
    if(j.scene!==38||this.gate()!==j.trail.gate)return "";
    return this.w.chair_read(1)===3?"The chair creaks under Silvio. Its top rail is warm against Mara’s fingers.":
      "The clerk puts a thumb on the worn brass cheek. There is another, lower down, under the stairs.";
  }
}
