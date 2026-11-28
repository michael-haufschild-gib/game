import { DrumPlayback } from "./drum-playback.js";
const balcony=8*960+945,desk=9*960+945;
const written=48;
function oldPass(saved,frontier,status){
  if(!saved||frontier<8)return false;
  if(frontier>9||status?.position>balcony||status?.legacyBefore>=9)return true;
  return frontier>=9&&saved.locations?.some(room=>room.scene>=9)===true;
}
function restore(w,saved,frontier,status){
  if(!w.promptwalk_reset)return true;
  w.promptwalk_reset();
  const data=saved?.promptwalk,past=oldPass(saved,frontier,status);
  if(data?.version!==1||!Array.isArray(data.fields)||data.fields.length!==written||!data.fields.every(Number.isFinite))return past;
  w.promptwalk_load_begin();
  for(const [i,value] of data.fields.entries())if(!w.promptwalk_load_value(i,value))return past;
  if(!w.promptwalk_load_end(frontier))return past;
  return data.prior===true&&past;
}
function readSound(w){
  const f=w.promptwalk_read;
  return [f(1),f(2),f(6),f(7)];
}
function report(j,voice,site,strength){
  j.notify({type:"promptwalk",voice,worldX:site*960+(site===8?882:872),strength});
}
function listen(j,w,previous,next){
  if(j.scene===8&&previous[0]<.91&&next[0]>=.91){
    report(j,"hinge",8,next[1]>.94?.87:.38);
  }
  if(j.scene!==9)return;
  if(previous[2]<.505&&next[2]>=.505)report(j,"knock",9,.60);
  if(previous[3]<35&&next[3]>=35&&w.promptwalk_mark(1,27)>.44&&w.promptwalk_mark(1,33)>.32){
    report(j,"nib",9,.55);
  }
}
function trace(w,track,count){
  return Array.from({length:count},(_,i)=>w.promptwalk_mark(track,i));
}
export class RecordingWalks {
  constructor(w,saved,frontier,status){
    this.w=w;
    this.prior=restore(w,saved,frontier,status);
    w.promptwalk_house_copy?.(Number(this.prior));
    this.drum=new DrumPlayback();
    this.open=this.gate();
    this.wardrobe=frontier>=12;
    w.promptwalk_wardrobe?.(frontier);
    this.last=w.promptwalk_read?readSound(w):null;
    this.prints=new Map();
  }
  save(){
    if(!this.w.promptwalk_saved)return undefined;
    return {version:1,prior:this.prior,fields:Array.from({length:written},(_,i)=>this.w.promptwalk_saved(i))};
  }
  gate(){
    const f=this.w.promptwalk_read;
    if(this.prior||!f||f(12))return Infinity;
    return f(11)?desk:balcony;
  }
  tick(j){
    this.drum.tick(j);
    if(!this.wardrobe&&j.findings.has(11)){
      this.wardrobe=true;this.w.promptwalk_wardrobe?.(12);
    }
    if(!j.started||!this.last||j.scene<8||j.scene>9)return;
    const next=readSound(this.w);
    listen(j,this.w,this.last,next);this.last=next;
    const open=this.gate();
    if(this.open===open)return;
    this.open=open;j.drama.limit(j);j.store();
  }
  snapshot(scene){
    const w=this.w,f=w.promptwalk_read;
    if(scene===13&&w.promptwalk_spool){
      const source=f(13);
      return {source,...this.traces(scene)};
    }
    if(!f||![8,9,12].includes(scene))return null;
    return {stop:f(0),pull:f(1),swing:f(2),outcome:f(3),cuff:f(4),bridge:f(5),draw:f(6),written:f(7),paired:Boolean(f(8)),
      ...this.traces(scene),departed:this.wardrobe&&Boolean(f(4)),prior:this.prior};
  }
  traces(scene){
    const w=this.w,f=w.promptwalk_read,revision=w.promptwalk_paper_revision?.();
    if(revision===undefined||revision!==this.revision){this.prints.clear();this.revision=revision;}
    if(this.prints.has(scene))return this.prints.get(scene);
    if(scene===13){
      const row=track=>Array.from({length:40},(_,i)=>w.promptwalk_spool(track,i));
      this.prints.set(scene,{upper:row(0),lower:row(1)});
    }else this.prints.set(scene,{upper:scene===9?trace(w,0,f(7)):[],lower:scene===9?trace(w,1,f(7)):[],
      page:scene===8&&f(3)?trace(w,2,40):[]});
    return this.prints.get(scene);
  }
  threshold(j){
    const gate=this.gate();
    if(!Number.isFinite(gate)||gate!==j.trail.gate)return "";
    if(gate===balcony){
      return this.w.promptwalk_read(3)===3?"The landlady holds out her sewing rest. The man offers the clean side of his cuff. The black slip is dry.":
        "The door is leaning hard against the stair latch. A folded page hangs from its heel. The landlady has both hands full of a coat.";
    }
    return "The end of the divided strip is still in the stair latch. Both needles have a common hammer. The nearer needle rests on a movable bridge.";
  }
}
