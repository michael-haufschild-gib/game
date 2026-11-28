import { supperLeft,supperRight } from "./outlines.js";

// The two actual cut edges run through the regular sewing pattern. Split an
// outline at the warp, the weft and the diagonal which bends each cell.
const divisions=6,rowSize=divisions+1;
export const linenPatterns=[
  {local:[-82,-15,85,70],cut:supperLeft},
  {local:[-2,-15,71,64],cut:supperRight},
];
function crossings(a,b){
  const times=[];
  for(let n=Math.floor(Math.min(a,b))+1;n<Math.max(a,b);n++)times.push((n-a)/(b-a));
  return times;
}
function grid(pattern,x,y){
  const [left,top,width,height]=pattern.local;
  return [divisions*(x-left)/width,divisions*(y-top)/height];
}
function edgePattern(pattern,a,b){
  const [u,v]=grid(pattern,...a),[s,t]=grid(pattern,...b);
  const splits=[0,...crossings(u,s),...crossings(v,t),...crossings(u-v,s-t)].sort((x,y)=>x-y);
  return splits.filter((f,i)=>!i||f-splits[i-1]>1e-7).map(f=>[u+(s-u)*f,v+(t-v)*f]);
}
function stitch(pattern){
  const points=pattern.cut.points;
  return points.flatMap((p,i)=>edgePattern(pattern,p,points[(i+1)%points.length]));
}
const hems=linenPatterns.map(stitch);
function locate(nodes,u,v){
  const col=Math.min(divisions-1,Math.max(0,Math.floor(u))),row=Math.min(divisions-1,Math.max(0,Math.floor(v)));
  const x=u-col,y=v-row,first=2*(row*rowSize+col),last=first+2*(rowSize+1);
  const joint=first+(x>=y?2:2*rowSize);
  const a=1-Math.max(x,y),b=Math.abs(x-y),c=Math.min(x,y);
  return [nodes[first]*a+nodes[joint]*b+nodes[last]*c,
    nodes[first+1]*a+nodes[joint+1]*b+nodes[last+1]*c];
}
export function inkPoint(linen,panel,x,y){
  if(!linen)return null;
  return locate(linen[panel].points,...grid(linenPatterns[panel],x,y));
}
export function cutHem(linen,panel){
  return hems[panel].map(([u,v])=>locate(linen[panel].points,u,v));
}
