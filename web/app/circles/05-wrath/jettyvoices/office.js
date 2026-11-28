import { places } from "./blocking.js";
import { lip } from "./bronze.js";
import { bar,ringTime,voicesAt } from "./music.js";
import { byBoat,followStroke,gunwale } from "./acting.js";
import { restoreBook } from "../../../game/drama/repertory.js";
import { restoreVisits } from "../../../game/drama/encores.js";
import { WitnessKeeper } from "../witness-keeper/keeper.js";
const closed={neri:0,ada:0,washer:0,caulker:0};
function clock(s){
  const max=[0,0,128*bar,ringTime][s.beat];
  return Number.isFinite(s.age)&&s.age>=0&&s.age<=max&&
    typeof s.struck==="boolean"&&(!s.struck||s.beat===2);
}
function saved(record,beat){
  const s=record?.jettyvoices;
  if(s?.version!==1||!Number.isInteger(s.beat)||s.beat>beat||s.beat<Math.max(0,beat-1))return null;
  return clock(s)?s:null;
}
function lastGesture(record){
  return restoreBook(record?.drama).get(34)?.length??0;
}
function sample(role,clip,age,length,power){
  return {role,clip,age,length,power,id:role,hz:0};
}
function cityPull(j){
  const turn=j.drama.exchange;
  if(turn?.scene!==34||turn.mark.role!=="ada"||turn.phase!=="reach")return 0;
  return turn.progress;
}
export class JettyVoices{
  constructor(w,record){
    const beat=lastGesture(record),s=saved(record,beat);
    this.keeper=new WitnessKeeper(record,beat);
    this.beat=s?.beat??beat;this.age=s?.age??(beat===3?ringTime:0);
    this.struck=s?.struck??false;this.sources={};
    this.visited=restoreVisits(record?.drama?.visits).has("spoon-tune");
    this.encore=false;this.pull=0;
  }
  save(){return {version:1,beat:this.beat,age:this.age,struck:this.struck,...this.keeper.save()};}
  block(j,scene,state){
    if(scene!==34)return;
    if(j.rooms.active===34)this.rim=gunwale(j.wasm);
    else if(!this.rim){
      const before=j.rooms.active;
      j.rooms.select(34);this.rim=gunwale(j.wasm);j.rooms.select(before);
    }
    byBoat(j,state,this.rim,this.age);
    this.keeper.block(j,state);
  }
  advance(next,dt){
    if(next!==this.beat){this.beat=next;this.age=0;this.struck=next===2;}
    else if(next===2){this.age+=dt;if(this.age>=128*bar){this.age-=128*bar;this.struck=false;}}
    else if(next===3)this.age=Math.min(ringTime,this.age+dt);
  }
  tick(j,dt){
    if(!j.started)return;
    const next=j.drama.book.get(34)?.length??0;
    this.keeper.tick(j,dt,next);
    this.pull=next===2?cityPull(j):0;
    this.advance(next,dt);
    followStroke(j.drama.exchange,this.rim,next,this.age);
    const seen=j.drama.visits.has("spoon-tune");
    if(j.scene!==16)this.encore=false;
    if(seen&&!this.visited&&j.scene===16)this.encore=true;
    this.visited=seen;
  }
  passage(scene){
    const {beat,age}=this,sing=beat===2;
    const {notes,throats}=sing?voicesAt(age):{notes:[],throats:closed};
    if(sing&&this.struck&&age<.75)notes.push(sample("spoon","jettyvoices/spoon",age,.75,1.05));
    if(beat===3&&age<ringTime)notes.push(sample("tongue","jettyvoices/tongue",age,ringTime,1.12));
    return {beat,age,throats,notes,pull:this.pull,hold:(scene===34&&beat>=2)||(beat===3&&age<ringTime)};
  }
  project(room){
    if(room.scene===16){room.jettySong={encore:this.encore};return;}
    if(room.scene!==34&&room.scene!==35)return;
    const s=this.passage(room.scene);
    if(room.scene===34)this.sources=places(room,s);
    room.jettySong={...s,sources:{...this.sources,tongue:lip(s)}};
  }
}
