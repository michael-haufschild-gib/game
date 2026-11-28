import { paintHearing } from "../../web/app/circles/05-wrath/hearing/paint.js";
function patch(s,scene,x,y){
  const sheet=document.createElement("canvas");sheet.width=960;sheet.height=540;
  const c=sheet.getContext("2d",{willReadFrequently:true});
  paintHearing(c,{scene,started:true,hearing:{...s,offset:(scene-30)*960},passed:true});
  return c.getImageData(x-8,y-5,16,10).data;
}
function differ(a,b){
  let count=0;
  for(let i=0;i<a.length;i+=4)if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>25)count++;
  return count;
}
export function silhouettes([clear,west,east]){
  const views=[clear,west,east];
  const left=views.map(s=>patch(s,30,783,310)),right=views.map(s=>patch(s,31,16,370));
  return {first:[differ(left[0],left[1]),differ(right[0],right[1])],
    second:[differ(left[0],left[2]),differ(right[0],right[2])]};
}
