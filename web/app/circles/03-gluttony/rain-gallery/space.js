import { rainWindows } from "./survey.js";
import { listeningEar } from "../../../audio/acoustics/pipe-space.js";

const origin=14*960;
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));

export function rainEar(state){
  const x=state.actorWorldX-origin;
  if(!state.started || !(x>-100 && x<1060))return null;
  const [ear,y]=listeningEar(state);
  return [ear-origin,y];
}

function chord(clip,y){
  let lo=Infinity,hi=-Infinity;
  for(let i=0;i<clip.length;i++){
    const a=clip[i],b=clip[(i+1)%clip.length];
    if((a[1]>y)===(b[1]>y))continue;
    const x=a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]);
    lo=Math.min(lo,x);hi=Math.max(hi,x);
  }
  return [lo,hi];
}

// Intersect a bank-to-ear ray with the stone face. At a pier the excess
// distance round its edge attenuates short wavelengths before the bass.
export function windowTransfer(window,[x,y]){
  const [,top,,height]=window.box;
  const slice=top+clamp(.70+(y-360)*.0013,.2,.91)*height;
  const [left,right]=chord(window.clip,slice);
  if(!(right>left))return {gain:0,hz:350,pan:0,delay:0};
  const edge=clamp(x,left,right),miss=Math.abs(x-edge),mid=(right+left)*.5;
  const near=19+Math.abs(y-slice)*.035,far=94;
  const detour=Math.hypot(near,miss)-near+Math.hypot(far,miss)-far;
  const bright=1/(1+.34*detour);
  const angle=(Math.atan2(right-x,near)-Math.atan2(left-x,near))/Math.PI;
  const spill=.023/Math.hypot(1,(mid-x)/154);
  const border=clamp((x+100)/100,0,1)*clamp((1060-x)/100,0,1);
  const mouth=clamp(.6*x+.4*mid,left,right);
  const distance=Math.hypot(x-mouth,y-slice,near)+Math.hypot(mid-mouth,far);
  return {gain:.24*border*(angle*(.37+.63*Math.sqrt(bright))+spill),
    hz:370+1500*Math.sqrt(bright),pan:.78*Math.tanh((mid-x)/100),delay:distance*.025/343};
}

export const shuttersAt=ear=>rainWindows.map(window=>windowTransfer(window,ear));
