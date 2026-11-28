import { mix } from "./pieces.js";
const shared=[
 [0,-13,377],[.15,-13,377],[.35,-20,369],[.43,-20,369],
 [.68,-5,365],[.78,-5,365],[.96,-13,377],[1,-13,377],
];
const quiet=[
 [0,-13,377],[.34,-13,377],[.45,-15,370],[.65,-5,365],
 [.74,-5,365],[.92,-13,377],[1,-13,377],
];
function sample(score,progress){
  const i=score.findIndex(([end])=>progress<=end);
  if(i<1)return score[i<0?score.length-1:0].slice(1);
  const a=score[i-1],b=score[i],t=(progress-a[0])/(b[0]-a[0]);
  return [mix(a[1],b[1],t),mix(a[2],b[2],t)];
}
export function service(s){
  if(s.answer<=0)return null;
  const t=1-s.answer,cup=sample(s.route===1?shared:quiet,t);
  const visitor=sample([[0,5,367],[.37,3,364],[.61,-3,365],[.79,-3,365],[1,6,372]],t);
  if(s.route===2)return {cup,visitor,rocco:t>.23?cup:null,agnese:null};
  const first=t<.43,meet=Math.max(0,Math.min(1,(t-.15)/.20));
  const approaching=[mix(-32,-20,meet),mix(380,369,meet)];
  return {cup,visitor,rocco:first?approaching:cup,agnese:first?cup:null};
}
