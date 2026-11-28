import { DryingWire } from "./clotheswire.js";
import { RackReader } from "./rack-reader.js";
const edge=53*960+324;
const fields=["signed","square","sponge","heel","feed","trial","destination","compared","answered","placed","striking","stroke"];
function reopen(w,record,frontier) {
  if(record?.version!==1 || !Array.isArray(record.fields))return false;
  let values=record.fields;
  if(w.court_clip && values.length===w.court_size()-3){
    const rack=values[6]?w.court_clip(4)-w.court_clip(3):0;
    values=[...values,rack,0,Number(Boolean(values[7] && values[8]))];
  }
  if(values.length!==w.court_size())return false;
  w.court_load_begin();
  if(!values.every((v,i)=>Number.isFinite(v) && w.court_load_value(i,v)))return false;
  return Boolean(w.court_load_end(frontier));
}
function behind(saved,frontier,status) {
  return Boolean(saved && (frontier>53 || status?.legacyBefore>=53 || frontier===53 && status?.position>edge));
}
function inkPicture(w) {
  const at=w.court_bitmap();
  return new Uint8Array(w.memory.buffer,at,32*12).slice();
}
const clue=[
  "Ottavia holds up a square cut out of boxwood. “First thing I ever signed with that was for eight chair legs. We'd turned seven.”",
  "“That one's mine,” Ottavia says. She turns the square as if she were looking for a raised splinter.",
  "Leone lays his thumb on her second corner. The joint on one finger opens a little and shuts. “I asked her.”",
  "“He writes names,” Ottavia says of Neri. “As for my hand, I lent it twice.” Her neighbour puts his thumb where it was the second time.",
];
const received=["","Ottavia slips the whole sheet into the clip at the window. It runs down the wire. “I'll tell anyone who asks.”",
  "The clip takes the proof. Leone slips the margin under his cuff. “My son sees me drop my spoon every morning,” he says. Ottavia puts her square back in her apron."];
function active(scene){return [52,53,54,55,63].includes(scene);}
export class BackCourt {
  constructor(w,saved,frontier,status) {
    this.w=w;if(!w.court_reset)return;
    w.court_reset();
    this.wire=w.court_clip?new DryingWire(w):null;
    this.reader=new RackReader();
    const ok=reopen(w,saved?.backcourt,frontier);
    this.past=behind(saved,frontier,status) && (!ok || saved.backcourt.prior===true);
    this.last=[w.court_get(0),w.court_get(6),w.court_get(4)];
    this.ink={key:null,pixels:[]};
  }
  save() {
    if(!this.last)return undefined;
    return {version:1,prior:this.past,fields:Array.from({length:this.w.court_size()},(_,i)=>this.w.court_saved(i))};
  }
  gate(){return !this.last || this.past || this.w.court_saved(6)?Infinity:edge;}
  inPocket(){return Boolean(this.wire && this.w.court_get(7) && !this.w.court_clip(2));}
  facingAt(kind,x,y){
    if(kind!==2400)return null;
    if(Math.hypot(x-891,y-299)<=13)return -1;
    return Math.hypot(x-943,y-292)<=13?1:null;
  }
  canMeet(kind){return kind!==2412 || !this.wire || this.reader.placed;}
  snapshot(scene) {
    if(!this.last || !active(scene))return null;
    const w=this.w,s=Object.fromEntries(fields.map((key,i)=>[key,w.court_get(i)]));
    s.leftForSquare=this.square;
    s.clip=this.wire?.picture(scene);
    if(scene<54)s.people=[0,1].map(i=>[0,1,2,3,4,5].map(f=>w.court_person(i,f)));
    if(scene===53 || s.destination){
      const key=w.court_revision();
      if(key!==this.ink.key)this.ink={key,pixels:inkPicture(w)};
      s.ink=this.ink;
      s.wet=Array.from({length:12},(_,i)=>w.court_get(12+i));
    }
    return s;
  }
  // The clip has carried the sheet to the far end of the drying wire.
  arrived(){return Boolean(this.wire && this.w.court_clip(0)>=this.wire.hi);}
  // Nothing sent from the court is still running down the wire.
  settled(){return !this.last[1] || !this.wire || this.arrived();}
  tick(j,dt) {
    this.square=j.trail.frontier>=63;
    if(!this.last || !j.started)return;
    const w=this.w;
    if(!active(j.scene) && this.settled()){
      this.reader.advance(j,dt,false,false);return;
    }
    w.court_step(dt);
    const now=[w.court_saved(0),w.court_saved(6),w.court_get(4)];
    this.reader.advance(j,dt,Boolean(now[1] && this.arrived()),w.court_get(7));
    this.announce(j,now);
  }
  announce(j,now) {
    const [signed,to,feed]=now,[marks,recipient,oldFeed]=this.last;
    if(signed!==marks)j.line(clue[signed]);
    if(to!==recipient){j.line(received[to]);j.drama.limit(j);}
    if(feed>.06 && oldFeed<=.06)j.notify({type:"backcourt",voice:"counterproof",worldX:53*960+239,strength:.57});
    this.last=now;
  }
  threshold(j) {
    if(j.trail.gate!==edge || j.scene!==53)return "";
    const s=this.snapshot(53);
    if(s.signed!==3)return "Mara can see the folding shop below her. There are two people's wrists against the paper up on the rail.";
    if(s.trial===1)return "The strip at the roller scarcely took the red. Even its ragged edge feels dry.";
    if(s.trial===2)return "The torn fibres stick out of the red streak sideways. One wooden cheek of the roller has a slot long enough to turn in.";
    if(s.trial===3)return "Leone can reach the clothesline. Ottavia has put a spindle in the window to keep the shutters open.";
    return "The corner of the loose sheet fits between the roller and the edge of the old fold. A sponge stands in its own dish.";
  }
}
