const sites=new Set([37,38,39,56]);
const fields=21;
function restore(w,s,frontier){
  if(s?.version!==1 || !Array.isArray(s.fields) || s.fields.length!==fields)return;
  w.shirt_load_begin();
  for(const [i,v] of s.fields.entries()){
    if(!Number.isFinite(v)||!w.shirt_load_value(i,v))return;
  }
  w.shirt_load_end(frontier);
}
function person(w,i){
  const get=k=>w.shirt_person(i,k);
  return {x:get(0),feet:get(1),vx:get(2),mode:get(4),facing:get(5),anchor:get(7),top:get(8),walked:get(15)};
}
function frame(w){
  const f=w.shirt_read;
  return {joined:Boolean(f(0)),sink:Boolean(f(1)),route:f(2),fit:f(3),visits:f(4),work:f(5),
    open:f(22),cuff:[f(20),f(21)],people:[person(w,0),person(w,1)],
    cloth:Array.from({length:9},(_,i)=>Array.from({length:4},(__,k)=>w.shirt_fold(i,k)))};
}
function busy(j){
  const a=j.input.action;
  if(a && (a.kind<3500 || a.kind>3505) && a.phase!=="approach")return true;
  return Boolean(j.drama.exchange||j.hands.waterPose());
}
function witness(f){return {joined:f(0),sink:f(1),route:f(2),work:f(5)>0};}
function sounds(j,f,was){
  const now=witness(f),x=f(20);
  if(now.route===2 && !was.route)j.notify({type:"reliefseat",voice:"loaded-oak",worldX:39*960+103,strength:.22});
  if(now.joined!==was.joined || now.route===1&&!was.route || now.sink&&!was.sink){
    j.notify({type:"scullery",voice:"linen",worldX:x,strength:.27});
  }
  if(now.work && !was.work)j.notify({type:"scullery",voice:"linen",worldX:56*960+740,strength:.25});
  return now;
}
export class LastShirt{
  constructor(w,saved,frontier){
    this.w=w;if(!w.shirt_reset)return;
    w.shirt_reset();restore(w,saved?.lastshirt,frontier);this.revision=w.shirt_read(19);this.last=witness(w.shirt_read);
  }
  tick(j,dt){
    if(!this.w.shirt_step || !j.started || !sites.has(j.scene))return;
    this.w.shirt_step(dt,j.trail.gate,Number(busy(j)));
    this.frame=null;
    const rev=this.w.shirt_read(19);
    if(rev===this.revision)return;
    this.revision=rev;this.last=sounds(j,this.w.shirt_read,this.last);j.store();
  }
  save(){
    if(!this.w.shirt_read?.(18))return undefined;
    return {version:1,fields:Array.from({length:fields},(_,i)=>this.w.shirt_saved(i))};
  }
  snapshot(scene){
    if(!sites.has(scene)||!this.w.shirt_read?.(18))return null;
    if(scene===56 && this.w.shirt_read(3)<1)return null;
    if(scene!==56){
      const x=this.w.shirt_person(0,0)-scene*960;
      if(x < -226 || x > 1024)return scene===39?{emptySink:true}:null;
    }
    this.frame??=frame(this.w);return this.frame;
  }
  pace(pace){
    if(pace===0 && this.w.shirt_read?.(0))return 2;
    return pace;
  }
  pose(j){
    const f=this.w.shirt_read;
    if(!f?.(0) || j.scene<37 || j.scene>39)return null;
    const x=f(20),y=f(21);
    if(Math.hypot(x-j.trail.x,y-j.floorY)>101)return null;
    return {room:j.scene,kind:3500,mode:"carry",phase:"operate",tool:"hand",progress:1,load:.24,
      contacted:true,contactWorldX:x,contactY:y,handWorldX:x,handY:y,facing:j.trail.facing,propId:-1};
  }
}
