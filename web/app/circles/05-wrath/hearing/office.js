const BASE=30*960,STOP=31*960+107,FIELDS=37;
const roles=["ada","remi","ilda"];
const keys=["phase","route","warp","tray","cargo","chair","board","x","keel","roll","speed","sink",
  "westMask","eastMask","westEar","eastEar","alongside","caught","views","handed","yaw","ready","underCradle","candidate"];
function grandfather(r,frontier,status){
  if(!r||frontier<31)return false;
  if(frontier>31||status.legacyBefore>=31||status.position>STOP)return true;
  const machine=r.locations?.find(entry=>entry.scene===31)?.machine;
  return Boolean(machine&&(Math.abs(machine[0]-.94)>.001||machine.slice(1,5).some(n=>n!==0)));
}
function remember(w,r,frontier,status){
  const data=r?.hearing,past=grandfather(r,frontier,status);
  if(data?.version!==1||!Array.isArray(data.fields)||data.fields.length!==FIELDS)return past;
  w.hearing_load_begin();
  for(const [i,n] of data.fields.entries())if(!Number.isFinite(n)||!w.hearing_load_value(i,n))return past;
  return w.hearing_load_end(frontier)?data.prior===true&&past:past;
}
function folk(w,i){
  const f=k=>w.hearing_person(i,k);
  return {role:roles[i],x:f(0)-BASE,y:f(1),vx:f(2),mode:f(4),facing:f(5),support:f(11)-1};
}
function start(h,j){
  if(j.scene!==30||!j.findings.has(30)||j.drama.exchange)return;
  const live=j.drama.play(30);
  if(live&&!j.drama.finished(30))return;
  const p=j.drama.stage(j,30).players.find(actor=>actor.role==="ada");
  const split=j.rooms.retainedMeter(29,7),shaft=j.rooms.retainedMeter(29,8);
  h.w.hearing_start(p?.x??222,p?.feetY??423,.33+.32*(split??.5)+.35*Math.max(0,Math.min(1,shaft??.5)));
}
function note(j,voice,x,strength){j.notify({type:"hearing",voice,worldX:BASE+x,strength});}
function moveWater(h,j,x){
  if(Math.abs(x-h.keel)>9){h.w.river_press?.(BASE+x,70,Math.min(26,Math.abs(x-h.keel)*1.5));h.keel=x;}
  if(Math.abs(x-h.hemp)>68){note(j,"warp",x,Math.min(.62,.20+Math.abs(h.w.hearing_read(10))/260));h.hemp=x;}
}
function changes(h,j,last,now){
  if(last===now)return;
  if(now===2)note(j,"boarding",h.w.hearing_read(7),.70);
  if(now===4)note(j,"warp",h.w.hearing_read(7),.49);
  if(now===5){j.drama.limit(j);j.evidence.solved(30);}
  j.store();
}
export class Hearing {
  constructor(w,r,frontier,status){
    this.w=w;this.prior=true;
    if(!w.hearing_reset)return;
    w.hearing_reset();this.prior=remember(w,r,frontier,status);
    this.phase=w.hearing_read(0);this.keel=w.hearing_read(7);this.hemp=this.keel;this.chair=w.hearing_read(5);
    this.levels=Array.from({length:66},(_,i)=>w.hearing_level(i));
  }
  save(){
    if(!this.w.hearing_saved)return undefined;
    return {version:1,prior:this.prior,fields:Array.from({length:FIELDS},(_,i)=>this.w.hearing_saved(i))};
  }
  gate(){return this.prior||!this.w.hearing_read||this.w.hearing_read(0)===5?Infinity:STOP;}
  tick(j,dt){
    const w=this.w;
    if(!j.started||!w.hearing_step||j.scene<28||j.scene>34)return;
    if(!w.hearing_read(0))start(this,j);
    if(!w.hearing_read(0))return;
    const home=w.supper_read?.(13)?w.supper_joint(32,0,0):743;
    w.hearing_step(dt,home);
    const phase=w.hearing_read(0),x=w.hearing_read(7),chair=w.hearing_read(5);
    moveWater(this,j,x);
    if(Math.abs(chair-this.chair)>.31){note(j,"chair",855,.46);this.chair=chair;}
    changes(this,j,this.phase,phase);this.phase=phase;
  }
  snapshot(scene){
    const w=this.w;
    if(!w.hearing_read||![28,30,31,32].includes(scene))return null;
    const s=Object.fromEntries(keys.map((key,i)=>[key,w.hearing_read(i)]));
    s.started=Boolean(s.phase);s.prior=this.prior;s.ownsAda=s.started&&(scene===28||!s.handed);
    s.people=roles.map((_,i)=>folk(w,i));s.offset=(scene-30)*960;
    if(scene===30||scene===31){
      s.water=this.levels.map((level,i)=>level+w.hearing_water(i));s.levels=this.levels;
    }
    return s;
  }
  dress(scene,s){
    if(scene!==30||!this.w.hearing_read?.(0))return s;
    s.players=s.players.filter(p=>p.role!=="ada");
    s.objects=s.objects.filter(p=>p.owner!=="ada");
    s.marks=s.marks.filter(p=>p.role!=="ada");
    return s;
  }
  threshold(j){
    if(this.gate()!==j.trail.gate||j.scene!==31)return "";
    const [phase,cargo,board]=[0,4,6].map(this.w.hearing_read);
    if(!phase)return "The last address has no name in front of it. Ada is still by the carter at the speaking cone.";
    if(!cargo)return "The low step is wet. Ilda’s ink chest is still between the two seats of the high desk.";
    if(phase<4)return "Ada holds the towpath rail. The short board on the low quay has a fork that fits the rubbed end of the gunwale.";
    if(board>.24)return "The raised hem of the skiff is straining the boarding fork. A rope at the low step takes its weight.";
    return "A red cuff shows through one speaking hole. There are two openings in the chair and a pale towel in Ada's own hand.";
  }
}
