import { paths } from "./geometry.js";
import { resonance } from "../../../audio/dynamics.js";

function channel(audio,source,dry,wet){
  const tail=audio.createDelay(.13),cloth=audio.createBiquadFilter();
  const volume=audio.createGain(),position=audio.createStereoPanner(),reflection=audio.createGain();
  cloth.type="lowpass";cloth.Q.value=resonance(.54);volume.gain.value=0;reflection.gain.value=.13;
  source.connect(tail).connect(cloth).connect(volume).connect(position).connect(dry);
  position.connect(reflection).connect(wet);
  return {follow(p,trim){
    const t=audio.currentTime;
    volume.gain.setTargetAtTime(p.gain*trim,t,.025);
    position.pan.setTargetAtTime(p.pan,t,.035);
    cloth.frequency.setTargetAtTime(p.cutoff,t,.035);
    tail.delayTime.setTargetAtTime(p.delay,t,.06);
  },close(){for(const node of [tail,cloth,volume,position,reflection])node.disconnect();}};
}
export function utterance(audio,dry,wet,take,at,done){
  const source=audio.createBufferSource();source.buffer=take.buffer;
  const outlets=Array.from({length:3},()=>channel(audio,source,dry,wet));
  let ended=false,closed=false,tail;
  function disconnect(){
    if(closed)return;
    closed=true;clearTimeout(tail);source.disconnect();
    for(const port of outlets)port.close();
    done();
  }
  // Leave any sound already travelling down a port in its delay line.
  source.onended=()=>{ended=true;if(!closed)tail=setTimeout(disconnect,140);};
  source.start(0,at);
  return {move(shapes){outlets.forEach((port,i)=>port.follow(shapes[i],take.trim));},
    close(){if(!closed&&!ended)source.stop();disconnect();}};
}
export function createVoiceBus(audio,dry,wet,sample){
  let wanted=null,active=null,id=-1,generation=0;
  function clear(){
    wanted=null;id=-1;generation++;active?.close();active=null;
  }
  async function load(ticket,clip){
    try{
      const take=await sample("acoustics/"+clip);
      if(ticket!==generation||audio.state!=="running"||!wanted)return;
      if(wanted.age>=take.buffer.duration)return;
      const current=utterance(audio,dry,wet,take,wanted.age,()=>{if(generation===ticket)active=null;});
      active=current;current.move(wanted.paths);
    }catch(error){
      if(ticket===generation)console.warn("Hearing voice",error);
    }
  }
  return {clear,update(s,x,y){
    if(!s||audio.state!=="running"){if(id!==-1)clear();return;}
    if(s.serial!==id){
      clear();id=s.serial;wanted={age:s.age,paths:paths(s,x,y)};
      void load(generation,s.role);return;
    }
    wanted={age:s.age,paths:paths(s,x,y)};
    active?.move(wanted.paths);
  }};
}
