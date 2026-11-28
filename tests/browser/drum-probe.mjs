import { strip } from "../../web/app/circles/02-lust/apparatus/drum-paper.js";
function ink(r){
  const canvas=document.createElement("canvas");canvas.width=960;canvas.height=540;
  const c=canvas.getContext("2d",{willReadFrequently:true});
  strip(c,r,null);
  return c.getImageData(0,0,960,540).data;
}
function diff(a,b,x,y,w,h){
  let count=0;
  for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){
    const n=(j*960+i)*4;
    if(Math.abs(a[n]-b[n])+Math.abs(a[n+1]-b[n+1])>30)count++;
  }
  return count;
}
export function compareTwoRolls([a,b]){
  const dry=ink(a),wet=ink(b);
  return {upper:diff(dry,wet,567,302,132,18),
    first:diff(dry,wet,651,327,17,17),second:diff(dry,wet,672,327,15,18)};
}
