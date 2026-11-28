import { joint } from "../../../cast/company/gait.js";
import { bakerSoles,carrierSoles } from "./soles.js";

const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const clip=x=>Math.min(1,Math.max(0,x));
const warm=s=>[s.x+19,s.floor-53];
function supportingPalm(s){
  const underside=[-52,s.sill(-31)-94+42*s.load];
  return mix([s.x-7,s.floor-36],underside,clip((s.load-.26)/.47));
}
function tildePalm(s){
  if(s.phase===1)return supportingPalm(s);
  if(s.phase===5)return [s.x+7,s.floor-53];
  if(s.phase===7)return warm(s);
  const turn=s.phase===6?s.effort*.43:0;
  const stem=[s.scoop[0]+8*s.bearing*Math.cos(turn),s.scoop[1]+1+8*Math.sin(turn)];
  return s.phase===6?mix(stem,warm(s),clip((s.effort-.37)/.55)):stem;
}
function carrier(s){
  const face=s.bearing<0?-1:1;
  const burden=s.phase===1?s.load:0,carrying=s.phase===4?s.heat:0;
  const lean=2.4*burden+1.6*carrying-.9*Number(s.phase===5);
  const dip=8.8*burden+2.9*carrying;
  return {role:"tilde",x:s.x,y:s.floor,face,lean,dip,turn:.58+.42*Math.abs(s.bearing),
    tilt:.13*burden+.07*carrying,head:.065+.18*burden+.12*Number(s.phase===5),
    soles:carrierSoles(s,face),near:s.phase===7?s.scoop:s.hand,far:tildePalm(s)};
}
function runningClew(s){
  const ring=376-31*s.haul,y=Math.min(391,ring+4),dy=y-ring;
  if(dy<=-6)return [112,y];
  if(dy<=1)return [112-3*(dy+6)/7,y];
  return [109+(dy-1)/4,y];
}
function baker(s){
  const x=98,receiving=s.phase===7?1:s.phase===6?s.effort:0;
  const hold=clip((receiving-.43)/.51),give=clip((receiving-.74)/.26);
  const eye=runningClew(s);
  const pan=[84,386],coolRim=[96,385],wet=Number(s.phase===5);
  return {role:"mina",x,y:s.sill(x),face:-1,lean:3.4*hold+1.7*wet,dip:2.5*hold-2*clip(s.haul),
    turn:.91+.09*hold,tilt:.04+.14*hold+.08*wet,head:.08+.18*hold-.08*clip(s.haul)+.22*wet,
    soles:bakerSoles(s,x),near:mix(pan,warm(s),give),far:wet?[81,381]:mix(eye,coolRim,hold)};
}
export function roofCompany(s){return [carrier(s),baker(s)];}

// Same hip turn as the paper bodice. The pins are the centres of the round
// armscyes printed on that sheet, including its slight oblique perspective.
export function armPins(p,near){
  const x=(near?-5.9:4.1)*p.turn,y=-54.8+31;
  const cs=Math.cos(p.tilt),sn=Math.sin(p.tilt);
  const shoulder=[x*cs-y*sn,-31+x*sn+y*cs];
  const target=near?p.near:p.far;
  const touch=[(target[0]-p.x)*p.face-p.lean,target[1]-p.y-p.dip];
  const elbow=joint(shoulder,touch,16.8,17.5,near?1:-1);
  return {shoulder,elbow,touch};
}
