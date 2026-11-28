import { chapelTransfer } from "./room.js";
import { resonance } from "../../../audio/dynamics.js";

export function soundPart(outputs,take,part,sites,offset,ended){
  const {audio,dry,send}=outputs;
  const voice=audio.createBufferSource(),colour=audio.createBiquadFilter();
  const pan=audio.createStereoPanner(),volume=audio.createGain(),wall=audio.createGain();
  voice.buffer=take.buffer;colour.type="lowpass";colour.Q.value=resonance(.56);
  voice.connect(colour).connect(volume).connect(pan).connect(dry);
  pan.connect(wall).connect(send);
  let stopping=false,closed=false;
  function follow(next,first=false){
    if(stopping)return;
    const p=chapelTransfer(next,part.site),t=audio.currentTime;
    const set=(param,value)=>first?param.setValueAtTime(value,t):param.setTargetAtTime(value,t,.035);
    set(pan.pan,p.pan);set(colour.frequency,p.cutoff);
    set(volume.gain,p.gain*part.level*take.trim);set(wall.gain,p.send);
  }
  function close(){
    if(closed)return;
    closed=true;
    for(const node of [voice,colour,volume,pan,wall])node.disconnect();
    ended();
  }
  voice.onended=close;
  follow(sites,true);voice.start(0,offset);
  return {follow,stop(immediate=false){
    if(immediate){close();voice.stop();return;}
    if(stopping)return;
    stopping=true;
    const t=audio.currentTime;
    volume.gain.cancelScheduledValues(t);volume.gain.setTargetAtTime(0,t,.008);voice.stop(t+.036);
  }};
}
