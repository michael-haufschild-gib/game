const step=1000/60;
const maximumLag=step*6;

// Painting on an integer number of refreshes gives both legs of a walk the
// same exposure on a 90 Hz panel. A missed vsync never advances the clock twice.
export function stageClock() {
  let previous,bank=0,paintAge=0,sincePaint=0,period=step;
  let window=[];
  function observe(elapsed) {
    if(elapsed<3 || elapsed>42)return;
    window.push(elapsed);
    if(window.length<12)return;
    const median=window.sort((a,b)=>a-b)[5];
    period=median*Math.max(1,Math.ceil(1000/(median*62)));
    window=[];
  }
  function reset() {
    previous=undefined;bank=0;paintAge=0;sincePaint=0;period=step;window=[];
  }
  function advance(now,ready,tick) {
    if(previous===undefined){previous=now;return ready?0:null;}
    const elapsed=Math.max(0,now-previous);
    previous=now;
    observe(elapsed);
    const dt=Math.min(maximumLag,elapsed);
    bank+=dt;paintAge+=dt;sincePaint+=dt;
    while(bank+.00001>=step) {tick(step/1000);bank=Math.max(0,bank-step);}
    if(!ready || paintAge+.9<period)return null;
    // Drop obsolete frames after a stall, retaining normal fractional vsync drift.
    paintAge=Math.max(-.9,paintAge-Math.max(1,Math.floor((paintAge+.9)/period))*period);
    const presented=Math.min(maximumLag,sincePaint)/1000;
    sincePaint=0;
    return presented;
  }
  return {advance,reset};
}

// Two submissions can overlap. The animation clock keeps running while the
// GPU finishes them. Device loss also settles a fence and releases its slot.
export function frameCapacity(queue) {
  let pending=0;
  function retire(){pending--;}
  return {
    get ready(){return pending<2;},
    submitted(){pending++;queue.onSubmittedWorkDone().then(retire,retire);},
  };
}
