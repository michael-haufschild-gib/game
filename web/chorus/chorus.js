import { FINAL, reportLine } from "./lines.js";
const ROOMS=new Set([7,10,12,36,54,63]);
const VOICES=["wood","alto","tenor"];
function restoreCards(w,data,frontier){
  if(!Array.isArray(data.cards)||data.cards.length>ROOMS.size)return;
  for(const card of data.cards){
    if(!Array.isArray(card)||card.length!==4)continue;
    const [site,key,bits,length]=card;
    if(ROOMS.has(site)&&Number.isInteger(key)&&Number.isInteger(bits)&&Number.isFinite(length))
      w.resonance_reprint(site,key,bits,length,frontier);
  }
}
function soot(w){
  const cards=[];
  for(const scene of ROOMS){
    const key=w.resonance_card(scene,0);
    if(key)cards.push([scene,key,w.resonance_card(scene,1),w.resonance_card(scene,2)]);
  }
  return cards;
}
export class Chorus{
  constructor(wasm,data,frontier){
    this.wasm=wasm;
    if(!wasm?.resonance_restore)return;
    const valid=data?.version===1&&Number.isInteger(data.score)&&data.score>=0&&data.score<(1<<20)&&Number.isFinite(data.length);
    if(valid&&wasm.resonance_restore(data.score,data.length,frontier))restoreCards(wasm,data,frontier);
    else wasm.resonance_restore(0,.64,frontier);
    this.sequence=wasm.resonance_sequence();
    this.report=wasm.resonance_report(0);
  }
  save(){
    const f=this.wasm?.resonance_score;
    return f?{version:1,score:f(0),length:f(1),cards:soot(this.wasm)}:undefined;
  }
  get choice(){return (this.wasm.resonance_score(0)>>13)&3;}
  square(scene,last){
    if(scene!==63||!last?.chorus||!this.wasm?.resonance_score)return "";
    return this.wasm.resonance_score(0)&(1<<19)?FINAL[this.choice]:"";
  }
  decorate(state,scene){
    const w=this.wasm;
    if(!ROOMS.has(scene)||!w?.resonance_score)return;
    const score=w.resonance_score(0);
    if(scene===63 && !(score&(1<<18)))return;
    const at=(port)=>{
      const hits=w.resonance_rake(scene,port,0);
      const strokes=Array.from({length:hits},(_,i)=>[0,1,2].map(f=>w.resonance_stroke(scene,port,i,f)));
      return {strokes,pressure:w.resonance_rake(scene,port,6),tone:w.resonance_rake(scene,port,5),clock:w.resonance_rake(scene,port,7)};
    };
    state.chorus={score,length:w.resonance_score(1),rakes:[at(0),at(1)]};
    state.hasResidents=true;
  }
  emit(j,seq){
    const f=(field)=>this.wasm.resonance_event(seq,field);
    j.notify({type:"resonance",voice:VOICES[f(0)],hz:f(1),gain:f(2),area:f(3),worldX:f(4),
      reflected:Boolean(f(5)),port:f(6),worldY:f(7)});
  }
  pump(j){
    const w=this.wasm;
    if(!j.started||!w?.resonance_sequence)return;
    const now=w.resonance_sequence();
    for(let i=Math.max(this.sequence+1,now-31);i<=now;i++)this.emit(j,i);
    this.sequence=now;
    const report=w.resonance_report(0);
    if(report===this.report)return;
    this.report=report;
    const scene=w.resonance_report(1),code=w.resonance_report(2);
    if(j.scene===scene && !j.drama.exchange) {
      j.line(reportLine(scene,code,this.choice));
      if(code===15)j.drama.last={scene,chorus:true};
    }
    j.evidence.clue(scene,"listening-"+code);
    j.store();
  }
}
