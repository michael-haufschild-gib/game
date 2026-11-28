const WIDTH=960, GATE=4*WIDTH+28;
const valid=n=>Number.isInteger(n)&&n>=0;
function workedGauge(saved){
  const gauge=saved.locations?.find(r=>r.scene===4)?.machine;
  return Boolean(gauge && (gauge[2]>0 || gauge[3]>0 || gauge[4]!==412 || gauge[5]===1));
}
function oldPass(saved,frontier,status) {
  if(!saved||frontier<4)return false;
  if(frontier>4||status?.legacyBefore>=4||status?.position>GATE)return true;
  return workedGauge(saved);
}
function open(w,saved,frontier,status){
  if(!w.understudy_reset)return true;
  w.understudy_reset();
  const data=saved?.understudy;
  const passed=oldPass(saved,frontier,status);
  if(!data)return passed;
  const f=data.fields;
  if(data.version!==1||!Array.isArray(f)||f.length!==4||!f.every(valid))return passed;
  if(!w.understudy_restore(...f,frontier))return passed;
  return data.prior===true&&passed;
}
export class Understudy{
  constructor(w,saved,frontier,status){
    this.w=w;
    this.prior=open(w,saved,frontier,status);
    this.reached=false;
  }
  save(){
    if(!this.w.understudy_read)return undefined;
    return {version:1,fields:[0,1,2,3].map(this.w.understudy_read),prior:this.prior};
  }
  gate(){return this.prior||this.opened() ? Infinity:GATE;}
  opened(){
    const f=this.w.understudy_read;
    return !f || Boolean(f(9)&&f(4)>.91);
  }
  tick(j,dt){
    const w=this.w;
    if(!j.started || !w.understudy_step || j.scene<3 || j.scene>6)return;
    const before=w.understudy_read(2);
    w.understudy_step(dt);
    if(this.reached!==this.opened()){
      this.reached=this.opened();
      j.drama.limit(j);
      j.store();
    } else if(!before&&w.understudy_read(2))j.store();
  }
  sample(j,scene){
    if(scene===6)this.w.understudy_trace?.(this.w.prop(0,1),Number(j.findings.has(6)));
  }
  snapshot(scene){
    const w=this.w,f=w.understudy_read;
    if(!f||![3,4,6].includes(scene))return null;
    const bends=Array.from({length:w.understudy_bend(0,2)},(_,i)=>[w.understudy_bend(i,0),w.understudy_bend(i,1)]);
    return {course:f(0),tied:Boolean(f(1)),entered:Boolean(f(2)),traced:Boolean(f(3)),
      rise:f(4),working:f(5),eye:[f(6),f(7)],paid:f(8),trueFoot:Boolean(f(9)),
      bench:f(10),prior:this.prior,bends};
  }
  threshold(j){
    if(this.gate()!==j.trail.gate || j.trail.frontier<4)return "";
    const f=this.w.understudy_read;
    if(f(1))return "The tread stays down. Above the cord the two brass heads pass through a single bent strap. Its underside has a cord-width groove.";
    if(f(0)===3)return "There is a turn round the iron heel. Its open eye still lies below the little belaying pin.";
    return "The tread bars the stair. A measuring cord runs off it into the low room under the seats. There is room to crawl there.";
  }
}
