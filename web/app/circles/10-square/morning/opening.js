import { castSheet } from "../../../cast/shades/paper.js";

export const jamb={left:-212,top:76,width:438,height:324};
export const sill=jamb.top+jamb.height;
const left=[[-213,402],[-212,254],[-215,232],[-211,225],[-212,163],[-204,147],
  [-206,136],[-186,125],[-182,111],[-165,107],[-152,94],[-115,86],[-101,81],[-63,83],[-34,75],[0,76]];
const right=[[0,76],[44,77],[71,84],[98,80],[143,92],[164,103],[182,105],[198,122],
  [206,124],[211,139],[222,149],[223,215],[219,226],[225,232],[224,399]];
const rim=[...left,...right.slice(1),left[0]];
export function openingSpan(y){
  const crossings=[];
  for(let i=1;i<rim.length;i++){
    const [x0,y0]=rim[i-1],[x1,y1]=rim[i];
    if((y0<=y)===(y1<=y))continue;
    crossings.push(x0+(x1-x0)*(y-y0)/(y1-y0));
  }
  return crossings.length?[Math.min(...crossings),Math.max(...crossings)]:null;
}
export function morningAperture(room,base){
  const s=room.morning;
  if(!s || base>s.seam+229 || base+960<s.seam-217)return null;
  const art=castSheet("street-before-morning");
  const cold=castSheet("frozen-morning");
  if(!art || !cold)return null;
  const edge=room.scene===62?[...left,[0,402]]:[...right,[0,402]];
  const x=room.scene===62?s.seam-215:s.seam;
  return {art,cold,box:[x,74,room.scene===62?215:226,329],cutEdge:false,
    clip:edge.map(([u,y])=>[u+s.seam,y]),picture:[s.seam+jamb.left,jamb.top,jamb.width,jamb.height]};
}

export function workingOpening(room){
  const mouth=room.recess;
  if(!room.morning || !mouth)return null;
  return mouth.box;
}
