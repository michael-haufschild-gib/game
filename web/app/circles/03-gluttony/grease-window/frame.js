import { linear,oval,rivet,stroke } from "../../../scenery/kit/material.js";
import { rope,timber } from "../../../scenery/kit/workshop.js";
import { aperture,pegs } from "./stock.js";

export function hanger(c,t){
  timber(c,[244,237],[617,236],7.7,t);
  for(const [x,y] of pegs){
    rope(c,[[x,239],[x+1,270],[x,y-22]],1.2);
    stroke(c,[[x-4,y-23],[x+4,y-23],[x+3,y-18]],"#a58b61",2.1);
  }
}
export function lightFrame(c,s,t,left,right,glass){
  const b=aperture(left,right);
  for(const x of [b.x-3,b.x+b.w+3])timber(c,[x,379],[x,b.y-2],4.6,t);
  timber(c,[b.x-5,b.y-3],[b.x+b.w+5,b.y-3],4.6,t);
  timber(c,[b.x-5,b.y+b.h+3],[b.x+b.w+5,b.y+b.h+3],5.2,t);
  c.fillStyle=linear(c,[b.x,b.y+10],[b.x+b.w,b.y+32],
    [[0,"#c8ad7f"],[.43,"#c3b99b"],[1,"#9d9c8a"]]);
  c.fillRect(b.x,b.y,b.w,b.h);
  const pitch=b.h/4,cover=1+(pitch-1)*(1-s.shadowX);
  for(let k=0;k<4;k++){
    const top=b.y+k*pitch;
    c.fillStyle="#4c463c";c.fillRect(b.x,top,b.w,cover);
    stroke(c,[[b.x+1,top+cover],[b.x+b.w-2,top+cover-.4]],"#97856b",1.2);
  }
  stroke(c,[[b.x+b.w+2,b.y+7],[600,b.y+6],[glass.x,glass.y]],"#8d7d66",2.2);
  for(const p of [left,right])rivet(c,p.x,p.y,4.4);
}
export function spring(c,p){
  stroke(c,[[p.x-5,p.y-3],[p.x,p.y+2],[p.x+3,p.y-3]],"#655543",1.8);
  rivet(c,p.x,p.y,1.75);
}
export function proofClip(c,clip,settled){
  const y=clip.y+1,tilt=clip.interactive||settled?3:-1;
  oval(c,clip.x,y,11,4,"#665543");
  stroke(c,[[clip.x-7,y],[clip.x,y-1],[clip.x+8,y-tilt]],"#b59a6c",3.2);
  rivet(c,clip.x-5,y,1.5);
  stroke(c,[[clip.x+2,y-2],[clip.x+8,y-tilt-1]],"#ddc998",.9);
}
