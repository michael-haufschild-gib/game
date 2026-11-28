const DOCK=59*960;
export const NET_GATE=DOCK+925;
const cues=["","flex","failure","glass"];
function install(w,data,frontier) {
  if(data?.version!==1 || !Array.isArray(data.record) || data.record.length!==15 || !data.record.every(Number.isFinite))return false;
  w.breakwater_load_begin();
  for(const [i,v] of data.record.entries()) {
    if(!w.breakwater_load_value(i,v))return false;
  }
  return Boolean(w.breakwater_load_end(frontier));
}
function previousPit(data,status) {
  const x=status.position-DOCK;
  return !data && x>=813 && x<867 && status.feet>441;
}
export class Breakwater {
  constructor(w,saved,frontier,status) {
    this.w=w;
    if(!w.breakwater_reset)return;
    const data=saved?.breakwater;
    this.passed=Boolean(saved && frontier>59 && (!data || data.passed===true));
    w.breakwater_reset(Number(previousPit(data,status)));
    if(data)install(w,data,frontier);
    this.sequence=w.breakwater_read(22);
    this.route=w.breakwater_read(5);
  }
  save(){
    if(!this.w.breakwater_read)return undefined;
    return {version:1,record:Array.from({length:15},(_,i)=>this.w.breakwater_read(i)),passed:this.passed};
  }
  gate(){return this.passed || !this.w.breakwater_read || this.w.breakwater_read(5) ? Infinity : NET_GATE;}
  guide(j) {
    const f=this.w.breakwater_read;
    if(!f || this.passed || f(5))return null;
    if(j.scene!==59 && !f(0) && !(f(7)&&f(4)<2))return null;
    return DOCK+this.w.breakwater_read(16);
  }
  snapshot(scene) {
    if(!this.w.breakwater_read || ![56,57,59,60,62].includes(scene))return null;
    const f=this.w.breakwater_read;
    return {tow:f(0),cover:Boolean(f(1)),sling:f(2),tension:f(18),salvage:f(4),route:f(5),shards:Boolean(f(6)),
      broken:Boolean(f(7)),sledge:f(8),top:f(9),bends:[12,13,14].map(f),loads:[19,20,21].map(f),peaks:[26,27,28].map(f),strain:f(17),
      blocked:this.gate()===NET_GATE};
  }
  tick(j,dt) {
    if(!j.started || !this.w.breakwater_step || j.trail.frontier<59)return;
    if(j.scene!==59 && j.guide.room(j)!==59)return;
    this.w.breakwater_step(dt,j.input.action?.held?j.input.action.load:0);
    const n=this.w.breakwater_read(22);
    if(n!==this.sequence)this.sound(j,n);
    const route=this.w.breakwater_read(5);
    if(route===this.route)return;
    this.route=route;j.drama.limit(j);
    if(j.findings.has(59))j.evidence.solved(59);
    j.line(route===1?"The runner comes off the board. Both spring dogs bite. Silvio walks back two paces and takes his hand off the load. The lid stays over the ice.":"Silvio steps off the sling. Mara pays the line back a hand at a time. The sledge, the box and both pairs of feet are on timber.");
    j.store();
  }
  sound(j,sequence){
    const f=this.w.breakwater_read,voice=cues[f(23)];
    this.sequence=sequence;
    j.notify({type:"breakwater",voice,worldX:f(24),strength:f(25)});
    if(j.scene!==59)return;
    if(voice==="failure")j.line("A white vein runs out under the runners. The whole black edge comes away. Canvas moves in the dark below.");
    if(voice==="glass")j.line("Under the boards there is a much smaller sound. Silvio puts a hand under the frame. Two cold halves move separately.");
    if(voice!=="flex")j.store();
  }
}
