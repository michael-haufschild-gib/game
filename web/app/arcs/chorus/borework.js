import { oval, stroke } from "../../cast/company/drawing.js";
import { timber } from "./instruments.js";

const COOL="#89979a", WARM="#b2916f";
function tapOff(ctx,ear,terminal,height,color) {
  const left=ear.x-18, x=terminal.x;
  timber(ctx,[[left,ear.y+6],[left, height],[x,height],[x,terminal.y]],3.3);
  for(const y of [terminal.y-6,terminal.y-12]){
    stroke(ctx,[[x-2.7,y],[x+2.6,y-.3]],color,1.45);
  }
}
function throughHole(ctx,mouth){
  oval(ctx,mouth.x-7,mouth.y-9,4,2.4,"#b5a181");
  oval(ctx,mouth.x-7,mouth.y-9,2.3,1.4,"#433e3a");
}
function returned(ctx,blue,house,above,by){
  const x=(blue.x+house.x)/2,mouth=by(1005);
  const spans=[[x-27,above],[x-27,above-18],[x+40,above-18],[x+40,above-10],
    [x-17,above-10],[x-17,above+5],[mouth.x+6,above+5],[mouth.x+6,mouth.y],[mouth.x,mouth.y]];
  timber(ctx,spans,3.5);
  stroke(ctx,[[x-29,above-15],[x-25,above-15]],"#c1ab85",1.7);
}
function fork(ctx,below,blue,house,by){
  const short=by(1008),long=by(1007);
  tapOff(ctx,blue,short,below,COOL);tapOff(ctx,house,long,below+5,WARM);
  throughHole(ctx,short);throughHole(ctx,long);
}
function woodenBase(ctx,s,by,blue,house){
  const bases=new Map([[7,[1000,1004]],[10,[1010,1009]],[36,[1015,1016]],
    [54,[1019,1020]],[63,[1022,1022]]]);
  const pair=bases.get(s.scene);
  if(!pair)return;
  const [first,last]=pair.map(by);
  const y=Math.max(first.y,last.y)+10;
  timber(ctx,[[first.x-16,y],[last.x+16,y]],3.7);
  for(const x of [blue.x-6,house.x-6])stroke(ctx,[[x-2,y-2],[x+2,y+3]],"#a18c6b",1.7);
}
export function pipework(ctx,s,blue,house,above,by){
  const lower=Math.min(blue.y,house.y)+25;
  woodenBase(ctx,s,by,blue,house);
  if(by(1005))returned(ctx,blue,house,above,by);
  if(s.scene===10)fork(ctx,lower,blue,house,by);
  if(s.scene===7)tapOff(ctx,blue,by(1004),lower,COOL);
  if(s.scene===36)tapOff(ctx,house,by(1014),lower,WARM);
  if(s.scene===54){
    tapOff(ctx,blue,by(1020),lower,COOL);tapOff(ctx,house,by(1019),lower+6,WARM);
    throughHole(ctx,by(1019));throughHole(ctx,by(1020));
  }
}
