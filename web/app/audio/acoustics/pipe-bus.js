import { listeningEar,pipeTransfer,receivingLip } from "./pipe-space.js";
import { warmedNote } from "../resonator.js";
import { earlyReflections, resonance } from "../dynamics.js";

// Each receiving lip is a soft lowpass at a quality factor of 0.65, written in
// the decibels Web Audio reads. Listeners identify the outlet by this value.
export const lipResonance=resonance(.65);

export function playOutlet(audio,dry,room,take,sound,done){
  const source=audio.createBufferSource(),filter=audio.createBiquadFilter();
  const gain=audio.createGain(),pan=audio.createStereoPanner(),spill=audio.createGain();
  source.buffer=take.buffer;filter.type="lowpass";filter.Q.value=lipResonance;
  source.connect(filter).connect(gain).connect(pan).connect(dry);
  pan.connect(spill).connect(room);
  let closed=false;
  function follow(ear,initial=false){
    const at=audio.currentTime,p=pipeTransfer(sound.lip,ear);
    const set=(param,value)=>initial?param.setValueAtTime(value,at):param.setTargetAtTime(value,at,.028);
    set(gain.gain,p.gain*take.trim*sound.level);set(pan.pan,p.pan);
    set(filter.frequency,p.cutoff);set(spill.gain,p.send);
  }
  function dispose(){
    if(closed)return;
    closed=true;
    for(const node of [source,filter,gain,pan,spill])node.disconnect();
    done();
  }
  source.onended=dispose;follow(sound.ear,true);source.start(0,sound.offset);
  return {follow,stop(){if(!closed){source.stop();dispose();}}};
}

export function pipeBus(audio,dry,sample){
  const live=new Set();
  let state=null,generation=0,pending=0,walls=null,lastReturn=0;
  function update(s){
    state=s;
    if(walls && !live.size && audio.currentTime>lastReturn){walls.close();walls=null;}
    walls?.room(s.circle);
    if(!live.size)return;
    const ear=listeningEar(s);
    for(const run of live)run.follow(ear);
  }
  async function hear(event){
    const note=warmedNote(event),lip=receivingLip(event,state);
    if(!state || !note || !lip || pending+live.size>=16)return;
    const turn=generation,at=audio.currentTime;
    pending++;
    try{
      const take=await sample("chorus/"+note.voice,note);
      const offset=Math.max(0,audio.currentTime-at);
      if(turn!==generation || audio.state!=="running" || offset>=take.buffer.duration)return;
      const sound={lip,level:note.amplitude,ear:listeningEar(state),offset};
      walls??=earlyReflections(audio,dry);walls.room(state.circle);
      lastReturn=Math.max(lastReturn,audio.currentTime+take.buffer.duration-offset+.3);
      const run=playOutlet(audio,dry,walls.send,take,sound,()=>live.delete(run));
      live.add(run);
    }finally{if(turn===generation)pending--;}
  }
  function clear(){
    generation++;pending=0;
    for(const run of live)run.stop();
    live.clear();
    walls?.close();walls=null;
  }
  return {update,hear,clear};
}
