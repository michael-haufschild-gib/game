import { sing } from "./voice.js";

class JettyBus {
  constructor(audio,dry,send,sample){
    Object.assign(this,{audio,dry,send,sample});
    this.live=new Map();this.loading=new Map();this.primed=new Set();this.finished=new Set();
    this.wanted=new Map();this.ear=[0,0];this.generation=0;
  }
  clear(){
    this.generation++;this.wanted.clear();this.loading.clear();this.finished.clear();
    for(const run of this.live.values())run.stop(true);
    this.live.clear();
  }
  async open(n,key){
    const ticket=this.generation;
    this.loading.set(key,ticket);
    try{
      const take=await this.sample(n.clip);
      const v=this.wanted.get(key);
      if(ticket!==this.generation||!v||this.audio.state!=="running")return;
      const run=sing(this.audio,this.dry,this.send,take,v.n,()=>{
        if(this.live.get(key)===run){this.live.delete(key);this.finished.add(key);}
      });
      if(run){this.live.set(key,run);run.follow(v.n,v.at,this.ear);}
      else this.finished.add(key);
    }catch(e){
      if(ticket===this.generation)console.warn("The song at the city",e);
    }finally{
      if(this.loading.get(key)===ticket)this.loading.delete(key);
    }
  }
  prepare(beat){
    const clips=beat===1?["jettyvoices/spoon","jettyvoices/neri","acoustics/ada"]:
      ["chorus/alto","chorus/tenor","jettyvoices/tongue"];
    for(const clip of clips){
      if(this.primed.has(clip))continue;
      this.primed.add(clip);void this.sample(clip).catch(()=>this.primed.delete(clip));
    }
  }
  sync(s){
    const next=new Map();
    for(const n of s.notes){
      const at=s.sources[n.role];
      if(at)next.set(n.id,{n,at});
    }
    this.wanted=next;
    for(const key of this.finished)if(!next.has(key))this.finished.delete(key);
    for(const [key,run] of this.live)if(!next.has(key)){run.stop();this.live.delete(key);}
    for(const [key,v] of next){
      const run=this.live.get(key);
      if(run)run.follow(v.n,v.at,this.ear);
      else if(!this.loading.has(key)&&!this.finished.has(key))void this.open(v.n,key);
    }
  }
  update(s,x,feet){
    if(s?.beat===1||s?.beat===2)this.prepare(s.beat);
    if(!s?.notes?.length||this.audio.state!=="running"){
      if(this.live.size||this.loading.size)this.clear();
      return;
    }
    this.ear=[x,feet-76];this.sync(s);
  }
}
export function createJettyBus(audio,dry,send,sample){
  return new JettyBus(audio,dry,send,sample);
}
