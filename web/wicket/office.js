import { officeCompany } from "./company.js";
import { openingAt } from "./speech.js";
const STOP=55*960+809;
const FIELDS=["step","tilt","paper","travel","speed","tally","drawer","seal","eye","haul","stool","lean","rate","palm","route","walk","clerk"];
const rooms=new Set([50,53,55,63]);
function install(w,s,frontier){
  if(s?.version!==1||!Array.isArray(s.fields)||s.fields.length!==FIELDS.length)return false;
  w.wicket_load_begin();
  for(const [i,v] of s.fields.entries())if(!Number.isFinite(v)||!w.wicket_load_value(i,v))return false;
  return Boolean(w.wicket_load_end(frontier));
}
function oldPass(data,frontier,x){
  return frontier>55 || frontier===55 && x>STOP || data?.drama?.scenes?.some(e=>e.scene===55 && e.choices?.length>0);
}
export class Wicket {
  constructor(w,saved,frontier,status){
    this.w=w;this.replyAge=Infinity;
    if(!w.wicket_reset)return;
    w.wicket_reset();
    const data=saved?.wicket;
    const valid=install(w,data,frontier);
    this.passed=Boolean(saved && oldPass(saved,frontier,status.position) && (!valid || data.passed===true));
    this.stamped=w.wicket_saved(2)===2;this.route=w.wicket_saved(14);
  }
  gate(){return !this.w.wicket_get || this.passed || this.w.wicket_get(14)?Infinity:STOP;}
  save(){
    if(!this.w.wicket_saved)return undefined;
    return {version:1,fields:FIELDS.map((_,i)=>this.w.wicket_saved(i)),passed:this.passed};
  }
  pointToDrawer(){this.replyAge=0;}
  snapshot(scene){
    if(!rooms.has(scene)||!this.w.wicket_get)return null;
    const w=Object.fromEntries(FIELDS.map((key,i)=>[key,this.w.wicket_get(i)]));
    w.passed=this.passed;
    const age=this.replyAge;
    w.reply=Math.min(1,age*6)*Math.max(0,Math.min(1,(2.9-age)/.45));
    w.mouth=openingAt(age);
    return w;
  }
  company(scene,stage){
    if(!this.w.wicket_get)return stage;
    return officeCompany(scene,stage,this.w.wicket_get(15),this.passed);
  }
  threshold(j){
    if(j.trail.gate!==STOP || j.scene!==55)return "";
    const d=this.w.wicket_get;
    if(!d(5))return "The last public counter is bare. The girl turns her wet cuff inside out. “They gave me brass at the repair shop. It went through there.”";
    if(!d(7))return "The clerk turns the receipt over. “The back of my desk is by the mirror-maker. You can still pull the drawer.”";
    return "The girl has a scrap in her hand. “If I put this on his desk, will he still see me?” The stool stands on two iron rails.";
  }
  tick(j,dt){
    if(!j.started || !this.w.wicket_step || j.trail.frontier<50)return;
    this.replyAge+=dt;
    this.w.wicket_step(dt);
    const stamped=this.w.wicket_saved(2)===2,route=this.w.wicket_saved(14);
    if(stamped&&!this.stamped){
      if(j.scene===50)j.line("The green board was up already. Now a brass tally drops into the little cup. The girl holds her folded sheet tighter.");
      j.notify({type:"wicket",voice:"stamp",worldX:50*960+201,strength:.7});j.store();
    }
    if(route!==this.route){
      j.drama.limit(j);if(j.findings.has(55))j.evidence.solved(55);
      j.notify({type:"wicket",voice:"rest",worldX:55*960+180,strength:.56});j.store();
    }
    this.route=route;this.stamped=stamped;
  }
}
