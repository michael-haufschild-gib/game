export const clamp = n => Math.max(0,Math.min(1,n));
export function fade(value, left = 0, right = 1) {
  const t=clamp((value-left)/(right-left));
  return t*t*(3-2*t);
}
export const mix = (a,b,t) => a+(b-a)*t;

function channel(previous, value, time, duration) {
  if (!previous) return {from:value,to:value,at:time,current:value};
  const current=mix(previous.from,previous.to,fade(time-previous.at,0,duration));
  if (value!==previous.to) return {from:current,to:value,at:time,current};
  return {...previous,current};
}

export function settledCue(room) {
  return {beat:room.drama?.performed ?? 0,mechanical:Number(Boolean(room.complete)),
    choices:room.drama?.choices ?? [],time:room.reducedMotion ? 0 : room.time ?? 0,
    reduced:Boolean(room.reducedMotion)};
}

// Cues for the companies the score places in `scenes`.
export function createDistantCues(scenes) {
  const rooms=new Map();
  return {observe(room) {
    if (!scenes.has(room.scene)) return;
    const cue=settledCue(room);
    const now=room.time ?? 0;
    const prior=rooms.get(room.scene);
    const recent=prior && now>=prior.seen && now-prior.seen<.7 && !cue.reduced;
    const beat=channel(recent && prior.beat,cue.beat,now,3.2);
    const machine=channel(recent && prior.machine,cue.mechanical,now,room.scene===52 ? 5.7 : 2.7);
    rooms.set(room.scene,{seen:now,beat,machine});
    return {...cue,beat:beat.current,mechanical:machine.current};
  }};
}
