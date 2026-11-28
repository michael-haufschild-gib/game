import { paintFeast } from "../../web/app/circles/03-gluttony/apparatus/feast-ink.js";
import { loadPropPicture } from "../../web/app/scenery/plates/prop-picture.js";
import { engraving } from "../../web/app/scenery/kit/material.js";
import { cutHem } from "../../web/app/circles/03-gluttony/apparatus/linen-mesh.js";
import { sheet } from "./stage-probe.mjs";

function changes(a,b,rect,dark=false){
  let count=0;
  for(let y=rect[1];y<rect[3];y++)for(let x=rect[0];x<rect[2];x++){
    const i=4*(960*y+x),delta=a[i]+a[i+1]-b[i]-b[i+1];
    if(dark ? delta>5 && a[i+3]>180 : Math.abs(delta)+Math.abs(a[i+3]-b[i+3])>32)count++;
  }
  return count;
}
function stripWater(state){
  return {...state,feastLinen:state.feastLinen.map(panel=>({...panel,water:new Float32Array(49)}))};
}
export async function inspectLinen({wet,best}){
  if(!await loadPropPicture("the-painted-supper"))throw Error("Missing the loaf and fish print");
  const c=sheet({willReadFrequently:true}).getContext("2d"),grain=engraving(c);
  const take=state=>{
    c.clearRect(0,0,960,540);paintFeast(c,state,grain);
    return c.getImageData(0,0,960,540).data;
  };
  const washed=take(wet),dry=take(stripWater(wet)),moving=take(best);
  const still=take({...best,feastLinen:null}),x=Math.floor(best.props[0].x);
  const right=cutHem(best.feastLinen,1),left=cutHem(best.feastLinen,0);
  const waist=points=>points.filter(([,y])=>y>262&&y<289).map(([x])=>x);
  return {wet:{darker:changes(dry,washed,[450,233,470,293],true),left:changes(dry,washed,[380,238,432,290]),
    dry:changes(dry,washed,[500,240,514,286])},
    lag:{hem:changes(still,moving,[x-18,266,x+70,304]),lintel:changes(still,moving,[350,218,590,231])},
    clearance:Math.min(...waist(right))-Math.max(...waist(left))};
}
