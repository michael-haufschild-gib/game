import { rainEar,shuttersAt } from "./space.js";
import { rainTexture } from "./grains.js";

function opening(audio,field,out){
  const flight=audio.createDelay(.16),loss=audio.createBiquadFilter();
  const level=audio.createGain(),place=audio.createStereoPanner();
  loss.type="lowpass";loss.Q.value=.61;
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

export function openRain(audio,out,take,ear,seed){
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
