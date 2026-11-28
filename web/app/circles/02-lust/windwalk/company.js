const WORLD=960;
function checkpointPosition(record){
  return record.actorWorldX??(record.scene??0)*WORLD+(record.actorX??0);
}
export function startFolk(wasm,record,frontier){
  wasm.windfolk_reset(checkpointPosition(record??{}),frontier);
  const seats=record?.windwalk?.company;
  if(!Array.isArray(seats)||![2,3].includes(seats.length))return;
  for(const [i,p] of seats.entries()){
    if(Array.isArray(p)&&p.length===2&&p.every(Number.isFinite))wasm.windfolk_restore(i,p[0],p[1],frontier);
  }
}
export function companyRecord(w){
  return [0,1,2].map(i=>[w.windfolk_get(i,12),w.windfolk_get(i,13)]);
}
export function companyAt(w,scene){
  const state=i=>{
    const a=f=>w.windfolk_get(i,f);
    return {x:a(0)-scene*WORLD,y:a(1),vx:a(2),mode:a(4),facing:a(5),brace:a(14),support:a(11)-1,
      anchorX:a(7)-scene*WORLD,anchorY:a(8)};
  };
  return [state(0),state(1),state(2)];
}
export function loftMark(scene,i){
  if(i===2)return scene===11?255:Infinity;
  if(scene===10)return [78,239][i];
  if(scene===12)return [86,235][i];
  return Infinity;
}
export function onMark(scene,p,i){
  return p&&Math.abs(p.x-loftMark(scene,i))<2.5&&Math.abs(p.vx)<1.;
}
export function travellingFromChoir(s,i){
  return s.windwalk?.company && !onMark(s.scene,s.windwalk.company[i],i);
}
