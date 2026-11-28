import {smooth} from "../../../cast/company/drawing.js";
import {clamp,mix,rail} from "./pieces.js";

function sole(s,x,lift=0){return [x,s.floor(x)-lift];}

// The cane takes the low board first. His sound shoe reaches the half
// landing. The wooden splint stays uphill until the front axle moves again.
export function transferFeet(s,x){
  const sound=smooth((s.step-.35)/.61);
  const follow=smooth((s.x+46)/19)*sound;
  const good=mix(-99,x+17,sound);
  const stiff=mix(-106,x-8,follow);
  const settle=smooth(s.rest);
  const front=mix(good,x+12,settle),back=mix(stiff,x+2,settle);
  return {good:sole(s,front,5*Math.sin(Math.PI*sound)*(1-settle)),
    stiff:sole(s,back,2.6*Math.sin(Math.PI*follow)*(1-settle))};
}

// The line tender walks out to pay off the falls. Only after both
// shoes have crossed the notch does she walk back to receive the cup.
export function tenderMark(s){
  const returning=smooth((s.x+46)/20)*smooth(s.step);
  return s.x+mix(70,25,returning);
}

function step(x,i){
  const stride=21,phase=(x+96)/stride+(i?.5:0),beat=Math.floor(phase);
  const fraction=phase-beat,swing=clamp((fraction-.5)*2);
  return {x:(beat+smooth(swing)-(i?.5:0))*stride-90,lift:3.6*Math.sin(swing*Math.PI)};
}

export function tenderFeet(s,x,rest){
  const feet=[step(x,0),step(x,1)];
  return feet.map((f,i)=>{
    const target=s.x-(i?65:58),at=mix(f.x,target,rest);
    const raised=f.lift*smooth(Math.abs(s.speed)/8);
    return [at,mix(s.floor(f.x)-raised,rail(s,target)-4,rest)];
  });
}
