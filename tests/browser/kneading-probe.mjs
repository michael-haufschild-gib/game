import { kneading } from "../../web/app/arcs/supper/kneading.js";
import { rollerFit,stockPiece } from "../../web/app/arcs/supper/kneading-stock.js";

const x0=100,y0=345,scale=3,w=170*scale,h=31*scale;
function sheet(draw){
  const canvas=document.createElement("canvas");canvas.width=w;canvas.height=h;
  const c=canvas.getContext("2d",{willReadFrequently:true});
  c.scale(scale,scale);c.translate(-x0,-y0);draw(c);
  return c.getImageData(0,0,w,h).data;
}
function offset(x,y){
  return 4*(Math.floor((x-x0)*scale)+w*Math.floor((y-y0)*scale));
}
function differs(a,b,i){
  return Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),
    Math.abs(a[i+2]-b[i+2]),Math.abs(a[i+3]-b[i+3]))>12;
}
function changed(a,b){
  let count=0;
  for(let i=0;i<a.length;i+=4)if(differs(a,b,i))count++;
  return count;
}
function dough(v,kettle=0){
  const p={x:v.x,y:357,state:v.held?1:0};
  const s={milk:v.milk,shape:v.shape,originalShape:v.commit,kettle,press:v.width,
    pin:(v.x-158)/87,pressLeft:v.left,pressRight:v.right};
  return sheet(c=>kneading(c,p,s));
}
function woodOnDough(v){
  const wood=sheet(c=>stockPiece(c,"pin",rollerFit(v.x,357))),worked=dough(v),bare=dough(v,1);
  let close=0;
  for(let x=v.x-14;x<=v.x+14;x+=.5){
    let underside=0,material=Infinity;
    for(let y=358;y<367;y+=.25){
      const i=offset(x,y);
      if(wood[i+3]>100)underside=y;
      if(differs(worked,bare,i))material=Math.min(material,y);
    }
    if(underside && material-underside<=1.1)close++;
  }
  return close;
}
export function readKneading(stages){
  const {thumb,long,returned,packed}=stages;
  const untouched=sheet(c=>stockPiece(c,"board",[108,352.7,151,20.1]));
  return {bearing:woodOnDough(thumb),farBearing:woodOnDough(long),
    shapes:changed(dough(thumb),dough(long)),returnTransfer:changed(dough(returned),dough(packed)),
    flourImprint:changed(dough(packed),untouched),extraFood:changed(dough(packed),dough(packed,1))};
}
