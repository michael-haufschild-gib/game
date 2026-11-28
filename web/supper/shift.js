import { queueReading } from "./voices.js";
const ROOMS=new Set([15,17,19,21,32]);
const KEYS=["milk","shape","heat","cooked","spoon","tasted","first","share","lid","rig","eye","travel","stalled","served","rescue","buckled","kettle",
  "pin","pressLeft","pressRight"];
const GATE=22*960-35;

function restore(w,data,frontier){
  const width=data?.version===1?17:data?.version===2?KEYS.length:0;
  if (!width || !Array.isArray(data.fields) || data.fields.length!==width)return false;
  w.supper_load_begin();
  for(const [i,f] of data.fields.entries()){
    if(!Number.isFinite(f) || !w.supper_load_value(i,f))return false;
  }
  return Boolean(w.supper_load_end(frontier));
}
function contact(w,scene,i){
  const f=k=>w.supper_joint(scene,i,k);
  return {x:f(0),feet:f(1),handX:f(2),handY:f(3)};
}
export class Supper {
  constructor(w,save,frontier){
    this.w=w;
    if(!w.supper_reset)return;
    w.supper_reset();
    const data=save?.supper;
    this.inherited=Boolean(save && frontier>21 && (!data || data.inherited===true));
    restore(w,data,frontier);
    this.served=w.supper_read(13);
  }
  parcel(){return this.w.supper_read && this.w.supper_read(1)>0 && !this.w.supper_read(16);}
  gate(){return this.w.supper_read && !this.inherited && !this.served?GATE:Infinity;}
  save(){
    if(!this.w.supper_read)return undefined;
    return {version:2,fields:KEYS.map((_,i)=>this.w.supper_read(i)),inherited:this.inherited};
  }
  snapshot(scene){
    if(!ROOMS.has(scene) || !this.w.supper_read)return null;
    const f=this.w.supper_read;
    const s=Object.fromEntries(KEYS.map((k,i)=>[k,f(i+20)]));
    if(scene===32 && !s.served)return null;
    s.press=f(45);s.originalShape=f(1);
    s.people=[contact(this.w,scene,0),contact(this.w,scene,1)];
    s.waiting=!this.inherited && !s.served;
    s.copper=f(41);s.jar=f(42);s.center=f(43);s.fault=f(44);
    return s;
  }
  reconcile(j){
    if(!this.w.supper_read)return;
    const next=this.w.supper_read(13);
    if(next===this.served)return;
    this.served=next;
    j.drama.limit(j);
    if(j.findings.has(21))j.evidence.solved(21);
    j.store();
  }
  threshold(j){
    if(j.scene!==21 || !j.findings.has(21) || this.gate()!==j.trail.gate)return "";
    return queueReading(this.w.supper_read);
  }
}
