function roller(frame){
  if(frame?.scene!==15 || !frame.supper)return null;
  const p=frame.props[frame.action?.propId];
  return p?.kind===1202 && p.state===1?p:null;
}

export function kneadingSound(){
  let distance=0,lastTake=-Infinity;
  return (frame,previous,effect)=>{
    const pin=roller(frame),old=roller(previous);
    if(!pin || !old){distance=0;lastTake=-Infinity;return;}
    const travel=Math.abs(pin.x-old.x);
    if(frame.time-previous.time>.45){distance=0;return;}
    distance+=travel;
    if(travel<.02 || distance<10 || frame.time-lastTake<.68)return;
    const milk=frame.supper.milk,voice=milk<.46?"crust-roll":"wet-roll";
    const pressure=Math.min(.46,.17+distance*.006);
    effect("material/"+voice,pressure,frame.origin+pin.x);
    distance=0;lastTake=frame.time;
  };
}
