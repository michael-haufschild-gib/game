export function visibleTrial(j){
  const paper=j.wasm,origin=51*960,half=j.trail.width/2;
  const top=j.presentation?.top??-Infinity,bottom=j.presentation?.bottom??Infinity;
  let mask=0;
  for(let id=0;id<2;id++){
    const x=origin+paper.prop(id,1),y=paper.meter(4+id);
    if(Math.abs(x-j.trail.camera)<=half-4 && y>=top+2 && y<=bottom-2)mask|=1<<id;
  }
  return mask;
}
