export const ASH_GATE=47*960-35;

function load(w,data,frontier) {
  if (data?.version!==1 || !Array.isArray(data.volumes) || data.volumes.length!==11) return false;
  w.ashwood_load_begin();
  for (const [field,value] of data.volumes.entries()) {
    if (!Number.isFinite(value) || !w.ashwood_load_value(field,value)) return false;
  }
  return Boolean(w.ashwood_load_end(frontier));
}

export class Returns {
  constructor(w,journey,frontier) {
    this.w=w;
    if (!w.ashwood_reset) return;
    w.ashwood_reset();
    const data=journey?.ashwood;
    this.inherited=Boolean(journey && frontier>46 && (!data || data.inherited===true));
    if (data) load(w,data,frontier);
    this.last=w.ashwood_read(9);
    this.hands=w.ashwood_read(8);
    this.flowing=w.ashwood_read(13)>.03;
  }
  gate() {return !this.w.ashwood_read || this.inherited || this.w.ashwood_read(9) ? Infinity : ASH_GATE;}
  save() {
    if (!this.w.ashwood_read) return undefined;
    const volumes=Array.from({length:11},(_,i)=>this.w.ashwood_read(i));
    return {version:1,volumes,inherited:this.inherited};
  }
  snapshot(scene) {
    if (scene<42 || scene>49 || !this.w.ashwood_read) return null;
    const f=this.w.ashwood_read;
    return {head:f(20),divide:f(21),water:[2,3,4,5,6,7].map(f),flow:[13,14,15,16,17,18,19].map(f),
      hands:f(8),passenger:f(9),travel:f(10),fork:f(11),boat:f(12),blocked:this.gate()===ASH_GATE};
  }
  tick(j,dt) {
    if (!this.w.ashwood_step || !j.started || j.trail.frontier<42 || j.scene>49 && this.w.ashwood_read(10)===1) return;
    this.w.ashwood_step(dt);
    const passenger=this.w.ashwood_read(9),hands=this.w.ashwood_read(8);
    this.hydraulicSounds(j,hands);
    if (passenger===this.last) return;
    this.last=passenger;
    j.notify({type:"place",mode:"pull",propKind:1104,worldX:46*960+225,load:.76});
    j.drama.limit(j);
    if (j.findings.has(46)) j.evidence.solved(46);
    j.store();
  }
  hydraulicSounds(j,hands) {
    const flow=this.w.ashwood_read(13)>.03;
    if (flow && !this.flowing) j.notify({type:"water",waterSource:"sluice",worldX:42*960+93,strength:18});
    this.flowing=flow;
    if (hands!==this.hands) {
      const willow=Boolean((hands^this.hands)&1);
      j.notify({type:"place",mode:"push",propKind:willow?1102:1103,worldX:willow?44*960+204:45*960+757,load:.3});
      this.hands=hands;
    }
  }
}
