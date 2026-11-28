import { contactGain, earlyReflections, resonance } from "./dynamics.js";
import { ambience } from "./ambience.js";
import { tunedPickup } from "./resonator.js";
import { houseURL } from "../boot/paths.js";
import { pipeBus } from "./acoustics/pipe-bus.js";
import { createVoiceBus } from "../circles/05-wrath/acoustics/bus.js";
import { createJettyBus } from "../circles/05-wrath/jettyvoices/bus.js";
import { galleryRain } from "../circles/03-gluttony/rain-gallery/audio.js";
import { chapelBus } from "../circles/06-heresy/chapel-voices/bus.js";

export const recording = (name) => houseURL("assets/audio/" + name + ".mp3").href;

async function decode(audio,name) {
  const response=await fetch(recording(name));
  if(!response.ok)throw new Error("Cannot open recording "+name);
  return audio.decodeAudioData(await response.arrayBuffer());
}

function samples(audio) {
  const cached = new Map();
  return function sample(name,note) {
    const key=note?[name,note.hz,note.reflected].join("/"):name;
    if (!cached.has(key)) {
      const load=note?sample(name).then(({buffer})=>tunedPickup(audio,buffer,note.voice,note.hz,note.reflected)):decode(audio,name);
      cached.set(key,load
        .then((buffer)=>({buffer,trim:contactGain(buffer)}))
        .catch((error) => { cached.delete(key); throw error; }));
    }
    return cached.get(key);
  };
}

function contacts(audio,warmth,room,sample){
  const live = new Set();
  let epoch = 0;
  async function strike(name, gain, pan, rate) {
    const at = epoch;
    const {buffer,trim} = await sample(name);
    if (at !== epoch || audio.state !== "running" || live.size >= 8) return;
    const source = new AudioBufferSourceNode(audio, { buffer, playbackRate: rate });
    const position = new StereoPannerNode(audio, { pan });
    const level = new GainNode(audio, { gain:gain*trim });
    source.connect(position).connect(level).connect(warmth);
    level.connect(room.send);
    live.add(source);
    source.onended = () => { live.delete(source); source.disconnect(); position.disconnect(); level.disconnect(); };
    source.start();
  }
  return {strike,clear(){epoch++;for(const source of live)source.stop();}};
}

export function mixer() {
  const audio = new AudioContext();
  const warmth = new BiquadFilterNode(audio, { type: "lowpass", frequency: 3200, Q: resonance(0.5) });
  const master = new GainNode(audio, { gain: 0.71 });
  const limiter = new DynamicsCompressorNode(audio, { threshold: -12, knee: 8, ratio: 3, attack: 0.012, release: 0.28 });
  warmth.connect(limiter).connect(master).connect(audio.destination);
  const room=earlyReflections(audio,warmth);
  const sample=samples(audio);
  const voices=createVoiceBus(audio,warmth,room.send,sample);
  const jetty=createJettyBus(audio,warmth,room.send,sample);
  const pipes=pipeBus(audio,warmth,sample);
  const rain=galleryRain(audio,warmth,sample);
  const chapel=chapelBus(audio,warmth,sample);
  const other=contacts(audio,warmth,room,sample);
  const air=ambience(audio,warmth,room.send,sample);
  function clear(){voices.clear();jetty.clear();pipes.clear();rain.clear();chapel.clear();other.clear();air.clear();}
  return {
    feed(element,initial) {
      const volume=new GainNode(audio,{gain:initial});
      audio.createMediaElementSource(element).connect(volume).connect(warmth);
      return (value,fade=.08) => volume.gain.setTargetAtTime(value,audio.currentTime,fade);
    },
    room:room.room,
    prime:sample,
    voices,
    jetty,pipes,rain,chapel,ambience:air,
    strike:other.strike,
    resume() { return audio.resume(); },
    close() {clear();room.close();return audio.close();},
    suspend() {clear();return audio.suspend();},
  };
}
