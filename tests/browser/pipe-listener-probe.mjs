import { recording } from "../../web/app/audio/mixer.js";
import { contactGain,earlyReflections,resonance } from "../../web/app/audio/dynamics.js";
import { tunedPickup,warmedNote } from "../../web/app/audio/resonator.js";
import { playOutlet } from "../../web/app/audio/acoustics/pipe-bus.js";

const rate=24000;
async function takeOf(event){
  const a=new OfflineAudioContext(1,128,rate),file=await fetch(recording("chorus/"+event.voice));
  const raw=await a.decodeAudioData(await file.arrayBuffer());
  const buffer=tunedPickup(a,raw,event.voice,event.hz,event.reflected);
  return {buffer,trim:contactGain(buffer)};
}
function phoneOutput(a){
  const warmth=a.createBiquadFilter(),speaker=a.createBiquadFilter();
  // The house's warmth filter, then a phone speaker's bass roll-off. Web Audio
  // reads these Q values as decibels, so quality factors go through resonance().
  warmth.type="lowpass";warmth.frequency.value=3200;warmth.Q.value=resonance(.5);
  speaker.type="highpass";speaker.frequency.value=180;speaker.Q.value=resonance(.65);
  warmth.connect(speaker).connect(a.destination);
  const walls=earlyReflections(a,warmth);walls.room(1);
  return {dry:warmth,room:walls.send};
}
function power(samples,from,to){
  let energy=0;
  const a=Math.round(from*rate),b=Math.min(samples.length,Math.round(to*rate));
  for(let i=a;i<b;i++)energy+=samples[i]**2;
  return Math.sqrt(energy/(b-a));
}
async function from(take,event,ear,steps=[]){
  const a=new OfflineAudioContext(1,rate,rate),out=phoneOutput(a);
  const sound={lip:event.lip,ear,level:warmedNote(event).amplitude,offset:0};
  const v=playOutlet(a,out.dry,out.room,take,sound,()=>{});
  const pauses=steps.map(step=>({paused:a.suspend(step.at),ear:step.ear}));
  const render=a.startRendering();
  for(const step of pauses){await step.paused;v.follow(step.ear);await a.resume();}
  const samples=(await render).getChannelData(0);
  return {body:power(samples,0,.35),late:power(samples,.34,.49)};
}
export async function listenAtLips({notes,near,far,steps}){
  const [blue,house]=notes,take=await takeOf(blue);
  const close=await from(take,blue,near),distant=await from(take,blue,far);
  const publicAtCup=await from(take,house,near),publicAtBell=await from(take,house,far);
  const walking=await from(take,blue,near,steps);
  return {close,distant,publicAtCup,publicAtBell,walking};
}
