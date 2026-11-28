import { rainEar,shuttersAt } from "./space.js";
import { rainTexture } from "./grains.js";
import { contactGain,resonance } from "../../../audio/dynamics.js";

const pressures=new WeakMap();
function foldToOne(audio,buffer){
  const mono=audio.createBuffer(1,buffer.length,buffer.sampleRate),sum=mono.getChannelData(0);
  const share=1/buffer.numberOfChannels;
  for(let c=0;c<buffer.numberOfChannels;c++){
    const pcm=buffer.getChannelData(c);
    for(let i=0;i<sum.length;i++)sum[i]+=pcm[i]*share;
  }
  return mono;
}
// Each small opening re-radiates the court's single pressure signal from its
// own bearing. A stereo take is folded first: a panner fed two channels moves
// one channel across, which makes an off-centre arch louder on a mono speaker.
// A panner sends a single channel to each ear at cos(π/4) when centred, where
// the two channels passed at unity, so the fold keeps the level the court was
// mixed at.
function pressureTake(audio,take){
  if(take.buffer.numberOfChannels===1)return take;
  if(!pressures.has(take.buffer)){
    const buffer=foldToOne(audio,take.buffer);
    pressures.set(take.buffer,{buffer,trim:contactGain(buffer)*Math.SQRT2});
  }
  return pressures.get(take.buffer);
}

function opening(audio,field,out){
  const flight=audio.createDelay(.16),loss=audio.createBiquadFilter();
  const level=audio.createGain(),place=audio.createStereoPanner();
  loss.type="lowpass";loss.Q.value=resonance(.61);
  level.gain.value=0;
  field.connect(flight).connect(loss).connect(level).connect(place).connect(out);
  return {
    point(p,at){
      level.gain.setTargetAtTime(p.gain,at,.05);
      loss.frequency.setTargetAtTime(p.hz,at,.04);place.pan.setTargetAtTime(p.pan,at,.04);
      flight.delayTime.setTargetAtTime(p.delay,at,.06);
    },
    close(){flight.disconnect();loss.disconnect();level.disconnect();place.disconnect();},
  };
}

export function openRain(audio,out,recorded,ear,seed){
  const take=pressureTake(audio,recorded);
  const feed=audio.createGain();feed.gain.value=take.trim;
  const values=shuttersAt(ear);
  const holes=values.map(()=>opening(audio,feed,out));
  const texture=rainTexture(audio,feed,take,seed);
  let x=NaN,y=NaN;
  return {
    follow(next){
      if(!(Math.abs(x-next[0])<.65 && Math.abs(y-next[1])<1.3)){
        [x,y]=next;
        shuttersAt(next).forEach((v,i)=>holes[i].point(v,audio.currentTime));
      }
      texture.pump();
    },
    stop(){texture.close();for(const h of holes)h.close();feed.disconnect();},
  };
}

export function galleryRain(audio,stage,sample){
  let ear=null,turn=0,pending=false,player=null,retry=0;
  async function load(token){
    pending=true;
    try{
      const take=await sample("rain-gallery/mudcourt");
      if(turn!==token || !ear || audio.state!=="running")return;
      player=openRain(audio,stage,take,ear,Math.random()*4294967296);
      player.follow(ear);
    }catch(e){
      if(turn===token){retry=audio.currentTime+12;console.warn("Courtyard rainfall",e);}
    }finally{if(turn===token)pending=false;}
  }
  function clear(){
    turn++;ear=null;pending=false;retry=0;player?.stop();player=null;
  }
  return {clear,update(state){
    const next=rainEar(state);
    if(!next){if(ear)clear();return;}
    ear=next;
    if(player)player.follow(ear);
    else if(!pending && audio.currentTime>=retry && audio.state==="running")void load(turn);
  }};
}
