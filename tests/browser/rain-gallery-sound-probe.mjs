import { openRain } from "../../web/app/circles/03-gluttony/rain-gallery/audio.js";
import { recording } from "../../web/app/audio/mixer.js";
import { contactGain } from "../../web/app/audio/dynamics.js";

const hz=24000,seed=52403;

function phone(a){
  const box=a.createBiquadFilter(),speaker=a.createBiquadFilter();
  box.type="lowpass";box.frequency.value=3200;box.Q.value=.5;
  speaker.type="highpass";speaker.frequency.value=180;speaker.Q.value=.65;
  box.connect(speaker).connect(a.destination);return box;
}
function energy(pcm,from,to){
  let sum=0;const lo=Math.round(from*hz),hi=Math.round(to*hz);
  for(let i=lo;i<hi;i++)sum+=pcm[i]*pcm[i];
  return Math.sqrt(sum/(hi-lo));
}
function fixedRepeat(pcm,lag){
  const d=Math.round(lag*hz),lo=hz;
  let cross=0,left=0,right=0;
  for(let i=lo;i<pcm.length-d;i++){
    const a=pcm[i],b=pcm[i+d];
    left+=a*a;right+=b*b;cross+=a*b;
  }
  return Math.abs(cross)/Math.sqrt(left*right);
}
async function print(take,ear,length){
  const a=new OfflineAudioContext(1,Math.round(length*hz),hz);
  const rain=openRain(a,phone(a),take,ear,seed);
  rain.follow(ear);
  const stops=[];
  for(let t=.24;t<length-.04;t+=.24)stops.push(a.suspend(t));
  const done=a.startRendering();
  for(const stop of stops){await stop;rain.follow(ear);await a.resume();}
  const pcm=(await done).getChannelData(0);
  rain.stop();return pcm;
}
export async function courtToPhone({open,stone,copper}){
  const decode=new OfflineAudioContext(1,256,hz);
  const file=await fetch(recording("rain-gallery/mudcourt"));
  if(!file.ok)throw Error("The commissioned muddy-court rain could not be fetched");
  const buffer=await decode.decodeAudioData(await file.arrayBuffer());
  const take={buffer,trim:contactGain(buffer)},length=Math.max(12.5,buffer.duration*2+2.5);
  const bank=await print(take,open,length);
  const pier=await print(take,stone,1.7),indoor=await print(take,copper,1.7);
  const floor=[1.4,3,5.5,8,10.3].map(t=>energy(bank,t,t+.32));
  return {open:energy(bank,.7,1.5),stone:energy(pier,.7,1.5),copper:energy(indoor,.7,1.5),
    floor:Math.min(...floor),repeat:[fixedRepeat(bank,buffer.duration),fixedRepeat(bank,2*buffer.duration)]};
}
