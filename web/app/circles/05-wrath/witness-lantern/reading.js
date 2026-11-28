import { propsOf } from "../../../game/journey/machine.js";
import { saveDeposition } from "../apparatus/deposition.js";
import { cuffExposure,witnessPickDistance } from "./fit.js";

export function witnessFront(state,props,x,y){
  for(const id of [4,8]){
    const p=props[id];
    if(p?.visible && witnessPickDistance(p,props,[x,y],state)===0)return p;
  }
  return null;
}

function onMuslin(w){
  const room={props:propsOf(w),deposition:saveDeposition(w),shadowX:w.meter(4)};
  const sight=cuffExposure(room);
  if(sight<.17)return "Mara feels the ninth turn with her nail. That part of the rubbing is still in shadow.";
  if(sight<.84)return "A strip of light picks out a few knuckles. The rest sinks into brown.";
  if(w.deposition_value(2)<0)return "The cloth gathers under four fingers. Beside them the strip waiting for the silt print is clean.";
  if(!w.meter(9))return "The fingers gather the blue sleeve. The dark knot falls wide of their stitched turn.";
  if(w.prop(3,4)!==2)return "Four fingers are holding wet cloth. The loose cord swings too far from the gauge to count against them.";
  if(!w.prop(4,6))return "Four fingers show through the slats. As the boat moves a dark bar cuts across the crease.";
  return "The ninth knot rests across the red stitch. Four bare fingers are still closed on the fold of a wet sleeve.";
}

function emptyReceiver(w,id){
  if(id===0)return Math.abs(w.meter(7))<.13?"The two channels carry the hull level. Light slips through the boards onto bare muslin.":"The near side lifts. One of the holes in the boat drops across the beam.";
  if(id===1)return Math.abs(w.meter(8)-360)<6?"The notches in the boat settle beside a cut in the gauge. The paper clip stands empty.":"The boat carries its two pierced boards past the cuts in the gauge. Mara still has the rubbing.";
  return Math.abs(w.meter(4)-360)<10?"The fist slips off the muslin. The wick points toward the empty brass clip.":"The bare muslin takes the blow again. Mara still has the folded rubbing.";
}
export function witnessPlacement(w,id){
  if(id===8 && w.deposition_value(0)!==2)return "Mara smooths the old fold against her belt. The mark on the flood gauge is still bare.";
  if(id===3)return w.prop(3,4)===2?"The knots lie in the pale groove. The cord holds its place against the gauge.":"The service cord comes free. Its knots move against Mara’s palm.";
  return w.deposition_value(0)===2?onMuslin(w):emptyReceiver(w,id);
}
export function witnessContact(w,p){
  if(p.id===9)return w.deposition_value(0)===2?onMuslin(w):"Mara eases the spring with her nail. There is room for a folded sheet.";
  if(p.id===8)return "The pinhole comes against her thumb. A damp line goes through the oilskin wrap.";
  return null;
}
