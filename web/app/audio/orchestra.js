import { recording } from "./mixer.js";
import { wetStage } from "../scenery/plates/places.js";
import { jettyScore } from "../circles/05-wrath/jettyvoices/music.js";

const cues=["prelude","score/lust","score/gluttony","score/greed","score/wrath",
  "score/heresy","score/violence","score/fraud","score/treachery","score/square"];
const gestures={orchestra:[3,"paper-orchestra"],pins:[1,"shoe-kitchen"]};
// Programme loudness measured through the 3.2 kHz house filter, before the
// mix bus. Preserve the shape and pauses of each individual performance.
const trims={prelude:3,lust:.93,gluttony:1.26,greed:1.17,wrath:1.17,heresy:.77,violence:2.29,
  fraud:.52,treachery:.94,square:.39,"paper-orchestra":.72,"adas-song":1.26,"shoe-kitchen":.47};

export function audioFailure(error) {
  if(error.name!=="NotAllowedError" && error.name!=="AbortError")console.warn("Theatre audio",error);
}
const play=(track)=>track.play().catch(audioFailure);

function stream(bus,loop) {
  const track=new Audio();
  track.loop=loop;track.preload="none";
  return {track,level:bus.feed(track,0)};
}

function selected(state,last) {
  const beat=gestures[state.drama?.episode];
  if(!beat || last?.scene!==state.scene || last.drama?.performed>=beat[0])return null;
  return state.drama.performed>=beat[0]?"score/"+beat[1]:null;
}

// In the violence circle the pit plays only in room 48 once its crossing is
// open. The kitchen's music stops on the frame its fire goes out.
function darkened(s,last) {
  if(s.circle===6 && (s.scene!==48 || !s.passed))return true;
  return Boolean(s.kitchenExtinguished && last?.kitchenExtinguished===false);
}
// One frame's instruction to the pit: SILENCE stops the desks, a name cues
// that recording and null lets the current performance continue.
const SILENCE=Symbol("silence");
function pitCall(s,last,arrival) {
  const river=jettyScore(s,last);
  if(river==="hold")return last?.jettySong?.hold?null:SILENCE;
  if(river==="release")return cues[s.circle];
  if(river==="encore")return "score/adas-song";
  if(darkened(s,last))return SILENCE;
  return selected(s,last) ?? (arrival(s)?cues[s.circle]:null);
}

function musicians(bus) {
  const desks=[stream(bus,false),stream(bus,false)];
  let chair=0,handoff=-1,permitted=false;
  return {
    cue(name,time) {
      const previous=desks[chair];previous.level(0,.14);
      chair=1-chair;
      const current=desks[chair];
      current.track.pause();current.level(0,.002);current.track.src=recording(name);
      play(current.track);current.level(.53*trims[name.split("/").at(-1)],.40);
      handoff=time+.85;permitted=true;
    },
    release(time) {
      if(handoff<0 || time<handoff)return;
      desks[1-chair].track.pause();handoff=-1;
    },
    stop() {
      for(const desk of desks)desk.track.pause();
      permitted=false;
    },
    hush() { for(const desk of desks)desk.track.pause(); },
    resume() { if(permitted && !desks[chair].track.ended)play(desks[chair].track); },
    ended() { return desks[chair].track.ended; },
  };
}

function scoreKeeper(bus) {
  const band=musicians(bus);
  const played=new Map();
  let last=null,at=-1e4;
  function cue(name,time) {
    if(time-(played.get(name) ?? -1e4)<70)return;
    band.cue(name,time);at=time;played.set(name,time);
  }
  function arrival(s) {
    if(last?.circle!==s.circle)return true;
    if(s.circle===6 && !last.passed && s.passed)return true;
    return s.scene!==last.scene && band.ended() && s.time-at>110;
  }
  return {
    update(s) {
      band.release(s.time);
      const call=pitCall(s,last,arrival);
      if(call===SILENCE)band.stop();
      else if(call)cue(call,s.time);
      last=s;
    },
    hush:band.hush,resume:band.resume,
  };
}

export function orchestra(bus) {
  const score=scoreKeeper(bus),water=stream(bus,true);
  water.track.src=recording("underfloor");
  let wet=null,flow=-1;
  return {
    update(state) {
      score.update(state);
      const damp=wetStage(state.scene);
      if(damp!==wet) {
        if(damp)play(water.track);else water.track.pause();
        wet=damp;
      }
      const volume=Math.min(.32,.12+Math.abs(state.flow)*.12);
      if(Math.abs(volume-flow)>.005){water.level(volume*12.6);flow=volume;}
    },
    hush() {score.hush();water.track.pause();wet=null;},
    resume() {score.resume();wet=null;},
  };
}
