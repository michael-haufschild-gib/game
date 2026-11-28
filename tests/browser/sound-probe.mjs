import { contactGain } from "../../web/app/audio/dynamics.js";
import { recording } from "../../web/app/audio/mixer.js";
import { tunedPickup } from "../../web/app/audio/resonator.js";

function measures(samples,hz,rate) {
  const start=Math.floor(rate*.21),end=Math.min(samples.length,start+Math.ceil(rate*.22));
  let power=0,high=0,lowest=0,frequency=0;
  for(let n=start+1;n<end;n++){
    power+=samples[n]*samples[n];
    const d=samples[n]-samples[n-1];high+=d*d;
  }
  for(let test=hz-18;test<=hz+18;test++){
    let sin=0,cos=0;
    for(let i=start;i<end;i++){
      const angle=2*Math.PI*test*(i-start)/rate;
      sin+=Math.sin(angle)*samples[i];cos+=Math.cos(angle)*samples[i];
    }
    const band=sin*sin+cos*cos;
    if(band>lowest){lowest=band;frequency=test;}
  }
  return {frequency,tail:Math.sqrt(power/(end-start)),brightness:Math.sqrt(high/Math.max(power,1e-15))};
}

export async function hearTubes(){
  const audio=new OfflineAudioContext(1,8192,24000),heard=[];
  for(const [voice,hz] of [["wood",133],["alto",165],["tenor",110]]){
    const recordingData=await fetch(recording("chorus/"+voice));
    const original=await audio.decodeAudioData(await recordingData.arrayBuffer());
    const note=tunedPickup(audio,original,voice,hz,false);
    const samples=note.getChannelData(0),trim=contactGain(note);
    const result=measures(samples,hz,note.sampleRate);
    heard.push({voice,hz,trim,...result,tail:result.tail*trim});
  }
  return heard;
}
