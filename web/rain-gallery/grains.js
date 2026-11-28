const fade=.58;
const up=Float32Array.from({length:33},(_,i)=>Math.sin(i*Math.PI/64));
const down=Float32Array.from(up).reverse();

// Overlap different portions of one diffuse take. The four apertures receive
// this single continuous pressure signal. No loud transient marks a restart.
export function rainTexture(audio,into,take,seed){
  let next=audio.currentTime,stream=seed>>>0,closed=false;
  const live=new Set();
  function random(){
    stream=(Math.imul(stream,1664525)+1013904223)>>>0;
    return stream/4294967296;
  }
  function add(start){
    const source=audio.createBufferSource(),envelope=audio.createGain();
    const duration=2.05+random()*.99,rate=.925+random()*.112;
    const offset=.05+random()*Math.max(0,take.buffer.duration-duration*rate-.1);
    source.buffer=take.buffer;source.playbackRate.value=rate;
    source.connect(envelope).connect(into);
    envelope.gain.setValueCurveAtTime(up,start,fade);
    envelope.gain.setValueCurveAtTime(down,start+duration-fade,fade);
    const stop=()=>{source.onended=null;source.disconnect();envelope.disconnect();live.delete(source);};
    live.add(source);source.onended=stop;
    source.start(start,offset);source.stop(start+duration);
    return start+duration-fade;
  }
  return {
    pump(){
      if(closed)return;
      const now=audio.currentTime;
      if(next<now)next=now;
      if(next<now+.34)next=add(next);
    },
    close(){
      closed=true;
      for(const source of live){source.stop();source.onended();}
    },
  };
}
