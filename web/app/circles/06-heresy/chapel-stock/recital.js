import { envelope } from "../../../cast/shades/paper.js";

const clamp=n=>Math.max(0,Math.min(1,n));
export const lineSeconds=5.63;
const cadence=[[0,.04],[.5,.04],[1.23,.39],[1.64,.39],[2.48,.77],[2.72,.77],
  [3.18,1],[4.56,1],[4.88,.04],[lineSeconds,.04]];
function followLine(room){
  if(room.reducedMotion)return 0;
  const time=room.time??0;
  return envelope((time+(room.chapelPerformance?.offset??0))%lineSeconds,cadence);
}

export function recital(room){
  const imprinted=room.props[4]?.state===2;
  const seen=imprinted && room.props[5]?.state===2;
  const exposure=imprinted?clamp(room.seatShadowX):0;
  const fold=Boolean(room.wardrobe?.rolled);
  if(fold)return {head:[-2,1],wrist:[-4,3.6],book:[0,2.2],turn:.94};
  if(room.complete)return {head:[-4.8,-2.0],wrist:[-4.8,-1.8],book:[-.6,-.7],turn:.18};
  if(seen)return {head:[-7.6,-2.9],wrist:[-3.7,-4.1],book:[-.4,-1.6],turn:.44};
  const syllable=followLine(room);
  return {head:[2.3-5.4*exposure,1.7+syllable*.45-exposure*1.8],
    wrist:[-2.6+6.9*syllable-1.9*exposure,-.4+syllable*.85-exposure],
    book:[.5,-.3*syllable],turn:.06+.14*syllable+.11*exposure};
}

export function costumePoint(u,v,score){
  const neck=clamp((.61-v)/.26);
  const finger=clamp(1-Math.abs(u-.59)/.51)*clamp(1-Math.abs(v-.74)/.28);
  const binding=clamp((v-.58)/.27);
  return [(u-.5)*72+score.head[0]*neck+score.wrist[0]*finger+score.book[0]*binding,
    (v-1)*84+score.head[1]*neck+score.wrist[1]*finger+score.book[1]*binding];
}
