// The three short pickups are original recordings. Use the steady vowel or the
// first wooden tap as excitation. The measured bore selects its own frequencies.
const pickup={
  wood:{pitch:250,offset:.047,body:.078,release:.13},
  alto:{pitch:360,offset:.29,body:.205,release:.19},
  tenor:{pitch:100,offset:.12,body:.205,release:.20},
};

function mode(hz,rate,decay) {
  const r=Math.exp(-1/(rate*decay));
  return {a:2*r*Math.cos(2*Math.PI*hz/rate),b:-r*r,drive:1-r,y:0,older:0};
}
function pump(filter,x) {
  const y=filter.a*filter.y+filter.b*filter.older+filter.drive*x;
  filter.older=filter.y;filter.y=y;
  return y;
}
function picked(samples,at) {
  const idx=Math.floor(at),frac=at-idx;
  return (samples[idx] ?? 0)*(1-frac)+(samples[idx+1] ?? 0)*frac;
}

export function tunedPickup(audio,buffer,voice,hz,reflected) {
  const take=pickup[voice],rate=buffer.sampleRate;
  const output=audio.createBuffer(1,Math.ceil(rate*(take.body+take.release*3)),rate);
  const dry=buffer.getChannelData(0),out=output.getChannelData(0);
  const bore=mode(hz,rate,take.release*.55),upper=mode(3*hz,rate,take.release*.32);
  const after=reflected?.37:.72;
  for(let i=0;i<out.length;i++) {
    const time=i/rate;
    const gate=Math.min(1,time/.009)*Math.max(0,Math.min(1,(take.body-time)/.07));
    const x=gate*picked(dry,take.offset*rate+i*hz/take.pitch);
    const wave=pump(bore,x)+.31*pump(upper,x);
    out[i]=(x*.24*after+wave*.73)*Math.min(1,(out.length-i)/(rate*.035));
  }
  return output;
}

export function warmedNote(event) {
  if(!Object.hasOwn(pickup,event.voice) || !Number.isFinite(event.hz) || !Number.isFinite(event.gain))return null;
  const hz=Math.max(75,Math.min(280,event.hz));
  const amplitude=.63*Math.sqrt(Math.max(0,Math.min(1,event.gain)));
  return {voice:event.voice,hz,reflected:Boolean(event.reflected),amplitude};
}
