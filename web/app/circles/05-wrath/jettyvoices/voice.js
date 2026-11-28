import { amplitude } from "./music.js";
import { earshot } from "./position.js";
import { resonance } from "../../../audio/dynamics.js";
// Source pitch, onset and phase-matched vowel crossings in each recording.
const body={ada:[155.5,.30,.348889,.406803],neri:[102.7,.17,.311837,.535873],
  washer:[354,.29,.388844,.491247],caulker:[99,.12,.230748,.381859]};
function envelope(n){
  if(!n.hz)return 1;
  return amplitude(n);
}
function transport(a,take,n){
  const src=a.createBufferSource();
  src.buffer=take.buffer;
  const [base,from,begin,end]=body[n.role]??[1,0],rate=n.hz?n.hz/base:1;
  if(n.hz){src.loop=true;src.loopStart=begin;src.loopEnd=end;}
  src.playbackRate.value=rate;
  return {src,start(){
    const elapsed=from+n.age*rate;
    const offset=src.loop&&elapsed>end?begin+(elapsed-begin)%(end-begin):elapsed;
    const available=src.loop?Infinity:(take.buffer.duration-offset)/rate;
    const remaining=Math.min(n.length-n.age,available);
    if(remaining<=.014)return false;
    src.start(0,offset);src.stop(a.currentTime+remaining);
    return true;
  }};
}
export function sing(audio,dry,send,take,n,done){
  const t=transport(audio,take,n),vel=audio.createGain(),p=audio.createStereoPanner();
  const filter=audio.createBiquadFilter(),echo=audio.createGain();
  filter.type="lowpass";filter.Q.value=resonance(.53);vel.gain.value=0;
  t.src.connect(filter).connect(vel).connect(p).connect(dry);
  p.connect(echo).connect(send);
  let retired=false,removed=false;
  function remove(notify=true){
    if(removed)return;
    removed=true;
    for(const node of [t.src,vel,p,filter,echo])node.disconnect();
    if(notify)done();
  }
  t.src.onended=()=>remove();
  if(!t.start()){remove(false);return null;}
  return {follow(note,source,ear){
    const f=earshot(note,source,ear),now=audio.currentTime;
    const power=f.gain*take.trim*envelope(note);
    vel.gain.setTargetAtTime(power,now,.018);filter.frequency.setTargetAtTime(f.hz,now,.04);
    p.pan.setTargetAtTime(f.pan,now,.028);echo.gain.value=f.echo;
  },stop(immediate=false){
    if(retired)return;
    retired=true;
    if(immediate){t.src.stop(audio.currentTime);remove();return;}
    vel.gain.setTargetAtTime(0,audio.currentTime,.012);
    t.src.stop(audio.currentTime+.055);
  }};
}
