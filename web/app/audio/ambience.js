import { circleAmbience, hearthBed, houseLayer } from "./ambience-score.js";
import { hearCoals } from "../effects/hearth/sound.js";

const overlap = 1.4, lookahead = 2, silent = 0.002;
const curve = (rising) => Float32Array.from({ length: 32 }, (_, i) => {
  const t = (i / 31) * (Math.PI / 2);
  return rising ? Math.sin(t) : Math.cos(t);
});
const fadeIn = curve(true), fadeOut = curve(false);
const between = ([low, high]) => low + Math.random() * (high - low);

// Another take than the last one, when there is one.
function pick(count, last) {
  if (count < 2) return 0;
  const i = Math.floor(Math.random() * (count - 1));
  return i >= last ? i + 1 : i;
}

// One continuous bed from short takes: each starts before the last ends,
// with an equal-power crossfade and a slightly different speed.
function bedLane(audio, output, sample, bed) {
  const level = new GainNode(audio, { gain: 0 });
  level.connect(output);
  const live = new Set();
  let next = 0, last = -1, pending = false, target = 0;
  async function queue(at) {
    last = pick(bed.takes.length, last);
    const { buffer } = await sample(bed.takes[last]);
    const rate = 0.98 + Math.random() * 0.04;
    const length = buffer.duration / rate, edge = Math.min(overlap, length / 3);
    const start = Math.max(at, audio.currentTime + 0.05);
    const source = new AudioBufferSourceNode(audio, { buffer, playbackRate: rate });
    const envelope = new GainNode(audio, { gain: 0 });
    source.connect(envelope).connect(level);
    envelope.gain.setValueCurveAtTime(fadeIn, start, edge);
    envelope.gain.setValueCurveAtTime(fadeOut, start + length - edge, edge);
    source.start(start);
    source.stop(start + length);
    live.add(source);
    source.onended = () => { live.delete(source); source.disconnect(); envelope.disconnect(); };
    return start + length - edge;
  }
  return {
    update(weight) {
      const wanted = bed.gain * weight;
      if (Math.abs(wanted - target) > 0.001) {
        target = wanted;
        level.gain.setTargetAtTime(wanted, audio.currentTime, 0.5);
      }
      if (weight <= silent) { if (!live.size) next = 0; return; }
      if (pending || audio.currentTime + lookahead < next) return;
      pending = true;
      queue(next).then((end) => { next = end; }, (error) => console.info("Ambience take unavailable", error))
        .finally(() => { pending = false; });
    },
    clear() {
      for (const source of live) source.stop();
      live.clear();
      next = 0; target = 0;
      level.gain.cancelScheduledValues(audio.currentTime);
      level.gain.setValueAtTime(0, audio.currentTime);
    },
  };
}

// Occasional sounds somewhere in the dark, never twice in the same place.
function spotLane(audio, output, send, sample, spot) {
  let due = null, last = -1;
  async function play(weight) {
    last = pick(spot.takes.length, last);
    const { buffer } = await sample(spot.takes[last]);
    const source = new AudioBufferSourceNode(audio, { buffer, playbackRate: 0.96 + Math.random() * 0.08 });
    const place = new StereoPannerNode(audio, { pan: (Math.random() * 2 - 1) * 0.7 });
    const level = new GainNode(audio, { gain: spot.gain * weight });
    source.connect(place).connect(level).connect(output);
    level.connect(send);
    source.onended = () => { source.disconnect(); place.disconnect(); level.disconnect(); };
    source.start();
  }
  return {
    update(weight, now) {
      if (weight <= silent) { due = null; return; }
      if (due === null) { due = now + between(spot.every); return; }
      if (now < due) return;
      due = now + between(spot.every);
      play(weight).catch((error) => console.info("Ambience sound unavailable", error));
    },
    clear() { due = null; },
  };
}

function layer(audio, output, send, sample, score) {
  const beds = score.beds.map((bed) => bedLane(audio, output, sample, bed));
  const spots = score.spots.map((spot) => spotLane(audio, output, send, sample, spot));
  return {
    update(weight, now) {
      for (const bed of beds) bed.update(weight);
      for (const spot of spots) spot.update(weight, now);
    },
    clear() { for (const lane of [...beds, ...spots]) lane.clear(); },
  };
}

// The sound of the house when nobody acts: the circle's beds and spots,
// crossfaded with the next circle across a join, over the house drone.
// state.circles is the blend the game computes for the camera ({near, far, share}).
export function ambience(audio, output, send, sample) {
  const circles = circleAmbience.map((score) => layer(audio, output, send, sample, score));
  const house = layer(audio, output, send, sample, houseLayer);
  const hearth = bedLane(audio, output, sample, hearthBed);
  return {
    update(state) {
      if (!state.circles) return;
      const { near, far, share } = state.circles;
      const now = audio.currentTime;
      let enclosed = 0;
      for (const [i, circle] of circles.entries()) {
        const weight = (i === near ? 1 - share : 0) + (i === far && far !== near ? share : 0);
        circle.update(weight, now);
        if (!circleAmbience[i].open) enclosed += weight;
      }
      house.update(enclosed, now);
      const coals = hearCoals(state.locations ?? [state], state.actorWorldX);
      hearth.update(coals ? Math.min(1, coals.gain / 0.29) : 0);
    },
    clear() { for (const part of [...circles, house, hearth]) part.clear(); },
  };
}
