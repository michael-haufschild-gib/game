import { miniature } from "../../web/app/circles/06-heresy/peepshow/miniature.js";
function pixels(ctx,s) {
  ctx.clearRect(0,0,960,540);
  miniature(ctx,s,0);
  return ctx.getImageData(0,0,960,540).data;
}
function changed(a,b,box) {
  let count=0;
  const [left,top,right,bottom]=box;
  for(let y=top;y<bottom;y++)for(let x=left;x<right;x++){
    const at=(y*960+x)*4;
    if(Math.max(...[0,1,2].map(i=>Math.abs(a[at+i]-b[at+i])))>16)count++;
  }
  return count;
}
export async function viewsOfTheRail(first,second) {
  const sheet=document.createElement("canvas");sheet.width=960;sheet.height=540;
  const ctx=sheet.getContext("2d",{willReadFrequently:true});
  let marks;
  for(let frame=0;frame<120;frame++) {
    const a=pixels(ctx,first),b=pixels(ctx,second);
    marks={fingers:changed(a,b,[872,284,896,304]),post:changed(a,b,[845,284,867,304]),
      passengers:changed(a,b,[775,249,919,275])};
    if(marks.fingers && marks.passengers)return marks;
    await new Promise(done=>requestAnimationFrame(done));
  }
  return marks;
}
