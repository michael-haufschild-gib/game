import { linear,stroke } from "../../../scenery/kit/material.js";
import { wallPicture } from "./wardrobe.js";
const plans=[
  ["M764 360 764 257 Q773 228 808 226 L911 228 Q931 235 933 263 L933 364Z",763,226,171,139],
  ["M754 422 754 353 Q771 331 797 328 L928 331 944 351 944 437 922 473 802 473Z",754,328,191,146],
];
const edges=[];
export function recess(c,site){
  const [svg,x,y,w,h]=plans[site];
  edges[site]??=new Path2D(svg);
  c.save();c.clip(edges[site]);
  if(!wallPicture(c,site,[x,y,w,h])){
    c.fillStyle=linear(c,[x,y],[x+w,y+h],[[0,"#3c302a"],[.29,"#6a584a"],[.78,"#534039"],[1,"#3e3028"]]);
    c.fillRect(x,y,w,h);
    for(let i=0;i<7;i++)stroke(c,[[x,y+i*24],[x+w,y+1+i*24]],"#5b483d",1.6);
  }
  c.restore();c.strokeStyle="#8a725a";c.lineWidth=1.4;c.stroke(edges[site]);
}
