import { oval,stroke } from "../../../cast/company/drawing.js";
import { polygon } from "../../../cast/upstage-company/hands.js";

export function wood(c,a,b,width){
  stroke(c,[a,b],"#342b26",width+1.8);
  stroke(c,[a,b],"#79604b",width);
  stroke(c,[[a[0],a[1]-width*.24],[b[0],b[1]-width*.24]],"#ad8a66",Math.max(.7,width*.21));
}
export function surface(s,x){return 452+s.left+Math.min(1,Math.max(0,(x+72)/128))*(s.right-s.left);}
const upper=x=>x< -119?423-(x+173)/3:x<0?405+18*(x+119)/119:423;
function handhole(c,x,y){
  wood(c,[x-4,y+34],[x+2,y-9],7);
  stroke(c,[[x-4,y+4],[x+3,y-5]],"#211f20",4.8);
  stroke(c,[[x-4,y+5.8],[x+4,y-3.5]],"#c1aa84",1.4);
}
export function cutaway(c,s){
  const l=surface(s,-72),r=surface(s,56);
  const dark=c.createLinearGradient(0,398,0,482);
  dark.addColorStop(0,"#202326");dark.addColorStop(.76,"#373a37");dark.addColorStop(1,"#374b4b");
  polygon(c,[[-137,upper(-136)],[-118,405],[0,423],[102,423],[56,r+15],[-72,l+15]],dark);
  wood(c,[-136,upper(-136)],[-72,l],4);wood(c,[56,r],[102,423],4);
  const frost=c.createLinearGradient(0,448,0,483);
  frost.addColorStop(0,"#a4b6b0");frost.addColorStop(.32,"#899c9b");frost.addColorStop(1,"#3e555d");
  polygon(c,[[-73,l],[-36,surface(s,-36)-.5],[7,surface(s,7)+.5],[57,r],[49,r+10],
    [29,surface(s,29)+9],[4,surface(s,4)+15],[-27,surface(s,-27)+10],[-65,l+13]],frost,"#acbcb3");
  stroke(c,[[-62,470],[-39,469.6],[-33,470],[4,469.8],[53,470]],"rgba(56,76,79,.73)",1.7);
  for(const x of [-64,-43,8,35,51]){
    const y=surface(s,x);
    stroke(c,[[x-4,y+1],[x+2,y+3],[x,y+5],[x+9,y+8]],"rgba(211,215,202,.57)",.8);
  }
  for(const x of [-70,55]){wood(c,[x,449],[x,474],2.4);stroke(c,[[x-2,466],[x+2,466]],"#e3d6b4",1.4);}
  handhole(c,-129,upper(-129)-42);handhole(c,95,383);
}
export function gutter(c,from,to){
  const x=Math.max(42,from),end=Math.min(1105,to);
  if(end<=x)return;
  const y=t=>369+(1105-t)*.047;
  wood(c,[x,y(x)+3],[end,y(end)+3],3.6);
  stroke(c,[[x,y(x)],[end,y(end)]],"#a79779",1);
  const first=42+Math.ceil((x-42)/67)*67;
  for(let px=first;px<end;px+=67)wood(c,[px,y(px)+4],[px+2,y(px)+10],2.4);
}
export function sortingBench(c,s){
  const y=s.blueY-29;
  wood(c,[1068,y+1],[1141,y+1],4.6);
  for(const x of [1073,1136])wood(c,[x,y+2],[x+1,y+29],3.6);
  oval(c,1105,369,5.6,2.7,"#362f29");
}
