import { rawToWorldY } from "../plates/registration.js";

// Left and right lintels, sill height and opening hand, on the original plate.
// The lower box is kept for someone the upper ticket office cannot count.
const raw=[
  [681,719,311,302,48,1],[548,568,196,192,23,-1],[748,777,207,197,30,-1],
];
export const boxFrames=raw.map(([left,right,top,end,height,hand])=>{
  const y=rawToWorldY(0,left,top),far=rawToWorldY(0,right,end);
  return {x:left,y,w:right-left,rise:far-y,h:rawToWorldY(0,left,top+height)-y,hand};
});
function smooth(n){const t=Math.max(0,Math.min(1,n));return t*t*(3-2*t);}
function knock(time,delay){
  const t=time-delay;
  return smooth(t/.46)*(1-smooth((t-1.02)/.86));
}

export function boxLives(room,id){
  const named=Boolean(room.lowerRowNamed);
  if(id===1)return {cover:named?.16:.79,lean:0,spool:named};
  const frame=boxFrames[id];
  const dx=Math.abs((room.actorX??-200)-frame.x-frame.w*.5);
  const near=room.started?smooth((165-dx)/110):0;
  const sound=room.reducedMotion?0:knock(room.houseCall?.afterStrike??-4,id===0?.12:.58);
  const lean=Math.max(sound,near*.82);
  return {cover:(id===0?.53:.62)-lean*(id===0?.46:.51),lean,spool:false};
}

// A swinging shutter occludes a known projected width. Its three vents
// pass light even when Mara sees the board almost face-on. The centre of
// the remaining clear opening moves towards the unhinged jamb.
export function behindShutter(room,index,source){
  const frame=boxFrames[index],life=boxLives(room,index);
  const c=life.cover,opaque=.926,open=1-c*opaque;
  const centre=(1-opaque*c*c)/(2*open);
  const u=frame.hand>0?centre:1-centre;
  const variance=(1-opaque*c**3)/(3*open)-centre*centre;
  return {...source,lamp:[frame.x+u*frame.w,frame.y+u*frame.rise+frame.h*.5,
    source.lamp[2],source.lamp[3]*open],shape:[frame.w*Math.sqrt(3*variance),frame.h*.5,0,0]};
}
