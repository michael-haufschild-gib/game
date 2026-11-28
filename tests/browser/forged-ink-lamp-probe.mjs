import { folio } from "../../web/app/circles/08-fraud/forged-ink/geometry.js";
import { contestedSheet,writingBoard } from "../../web/app/circles/08-fraud/forged-ink/paint.js";
import { boardShadow } from "../../web/app/circles/08-fraud/forged-ink/shadow.js";
import { carriedSource } from "../../web/app/lighting/relighting/lights.js";

const scale=3,left=577,top=323;
function exposure(room,justShadow){
  const c=document.createElement("canvas");c.width=110*scale;c.height=72*scale;
  const b=c.getContext("2d",{willReadFrequently:true});b.scale(scale,scale);b.translate(-left,-top);
  b.fillStyle="#eee1c8";b.fillRect(left,top,110,72);
  if(justShadow)boardShadow(b,room,folio(room,room.props),writingBoard,false);
  else{
    const blank=document.createElement("canvas");blank.width=blank.height=1;
    contestedSheet(b,room,b.createPattern(blank,"repeat"));
  }
  return b.getImageData(0,0,c.width,c.height).data;
}
function additionalShade(window,withLamp){
  let amount=0,moment=0,area=0;
  for(let i=0;i<window.length;i+=4){
    const delta=window[i]-withLamp[i];
    if(delta<=3)continue;
    amount+=delta;area++;moment+=delta*(left+((i/4)%(110*scale)+.5)/scale);
  }
  return {area:area/scale**2,centre:amount?moment/amount:0};
}
function withWick(room,x,hooded){
  const wick=carriedSource({promptAt:{x,y:303}},hooded?{hooded:true}:null)[0];
  return {...room,carriedPractical:wick?{scene:51,wick}:null};
}
// Repeat one genuine, still-held native stroke under the registered window
// and two actual prompt-wick registrations. Geometry and the iris stay fixed.
export function shadeOfInk(physical){
  const {peel,wet,tent,props}=physical;
  const room={scene:51,props,forgedInk:{peel,wet,tent}};
  const result=[];
  for(const justShadow of [true,false]){
    const window=exposure(room,justShadow);
    result.push([605,684].map(x=>additionalShade(window,exposure(withWick(room,x,false),justShadow))));
    result.push(additionalShade(window,exposure(withWick(room,605,true),justShadow)));
  }
  return {bare:result[0],hooded:result[1],printed:result[2],covered:result[3]};
}
