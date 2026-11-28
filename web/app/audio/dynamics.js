// Web Audio reads a low-pass or high-pass Q as decibels of resonance at the
// cutoff, not as a quality factor. Filters here are tuned as quality factors.
export const resonance = (quality) => 20 * Math.log10(quality);

// Estimate the body of a gesture from its loudest 50 ms. Measuring by windows
// keeps a softly recorded boot audible without boosting the silence after it.
export function contactGain(buffer) {
  const frames=Math.max(1,Math.round(buffer.sampleRate*.05));
  let body=0,peak=0;
  for(let channel=0;channel<buffer.numberOfChannels;channel++) {
    const samples=buffer.getChannelData(channel);
    for(let start=0;start<samples.length;start+=frames) {
      const end=Math.min(samples.length,start+frames);
      let energy=0;
      for(let i=start;i<end;i++) {
        const sample=samples[i];
        energy+=sample*sample;
        peak=Math.max(peak,Math.abs(sample));
      }
      body=Math.max(body,Math.sqrt(energy/(end-start)));
    }
  }
  if(peak<.0001)return 1;
  return Math.min(7,.78/peak,.19/Math.max(body,.0001));
}

// First reflections reach the listener after the direct sound. The distances
// represent the nearest wall and the far gallery in each setting, in metres.
const walls=[[8,19],[15,24],[4,13],[7,16],[21,34],[5,18],[24,35],[4,8],[11,26],[0,0]];
export function earlyReflections(audio,output) {
  const send=new GainNode(audio,{gain:1});
  const makeTap=(pan,gain)=>{
    const delay=new DelayNode(audio,{maxDelayTime:.3});
    const soft=new BiquadFilterNode(audio,{type:"lowpass",frequency:1450,Q:resonance(.45)});
    const level=new GainNode(audio,{gain});
    const place=new StereoPannerNode(audio,{pan});
    send.connect(delay).connect(soft).connect(level).connect(place).connect(output);
    return {delay,close(){for(const node of [delay,soft,level,place])node.disconnect();}};
  };
  const near=makeTap(-.45,.21),far=makeTap(.38,.11);
  let prior=-1;
  return {
    send,
    room(circle) {
      if(circle===prior)return;
      prior=circle;
      const [a,b]=walls[circle] ?? walls[9];
      send.gain.setTargetAtTime(a>0?1:0,audio.currentTime,.12);
      near.delay.delayTime.setTargetAtTime(a*2/343,audio.currentTime,.08);
      far.delay.delayTime.setTargetAtTime(b*2/343,audio.currentTime,.08);
    },
    close(){send.disconnect();near.close();far.close();},
  };
}
