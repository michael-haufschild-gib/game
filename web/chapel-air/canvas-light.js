import { beamTransmission,sectionAt,wick } from "./grid.js";

const stocks=new Map();
function softStrip(colour,core){
  const key=colour+"/"+core;
  if(stocks.has(key))return stocks.get(key);
  const paper=document.createElement("canvas");paper.width=1;paper.height=96;
  const c=paper.getContext("2d"),ink=c.createLinearGradient(0,0,0,96);
  for(let i=0;i<=32;i++){
    const r=Math.abs(i/16-1),v=Math.max(0,Math.min(1,(1-r)/(1-core)));
    ink.addColorStop(i/32,`rgba(${colour},${v*v*(3-2*v)})`);
  }
  c.fillStyle=ink;c.fillRect(0,0,1,96);stocks.set(key,paper);
  return paper;
}

function photograph(c,lamp,shaft,strip,a,b,alpha){
  if(a>=b)return;
  const start=sectionAt(shaft,a+.0001),end=sectionAt(shaft,b-.0001);
  if(!start.gain)return;
  const slope=(end.center-start.center)/(b-a);
  c.save();c.translate(a,start.center);c.transform(1,slope,0,1,0,0);
  for(let x=a;x<b;x+=6){
    const width=Math.min(6,b-x),mid=x+width*.5,{center,half,gain}=sectionAt(shaft,mid);
    const through=gain*beamTransmission(shaft.transmission,wick[0]+mid);
    const flux=through*lamp[3]/(1+3*(mid**2+center**2)/lamp[2]**2);
    c.globalAlpha=alpha*(-Math.expm1(-flux));
    c.drawImage(strip,x-a,-1.2*half,width,2.4*half);
  }
  c.restore();
}

// Draw the approaching beam and the transmitted image about their own straight
// axes. A partial eclipse shifts the image towards the unburned paper edge.
export function drawReadingLight(c,source,colour="255,214,149",range=[0,780]){
  const {lamp,shape}=source,strip=softStrip(colour,.78/1.2),shaft=shape.shaft;
  const alpha=c.globalAlpha,a=Math.max(0,range[0]),b=range[1];
  c.save();c.translate(lamp[0],lamp[1]);
  photograph(c,lamp,shaft,strip,a,Math.min(b,291),alpha);
  photograph(c,lamp,shaft,strip,Math.max(a,291),b,alpha);
  c.restore();
}

export function drawHighSlit(c,source){
  const [x,y]=source.lamp,slope=source.shape[2],scale=Math.hypot(slope,1);
  const strip=softStrip("245,207,157",.20/1.55),alpha=c.globalAlpha;
  c.save();c.translate(x,y);c.transform(slope/scale,1/scale,-1/scale,slope/scale,0,0);
  for(let along=0;along<650;along+=6){
    const mid=along+3,w=4.8+mid*.17;
    const depth=.64*Math.exp(-mid/194)*Math.min(1,mid/7)*Math.max(0,Math.min(1,(416-y-mid/scale)/61));
    c.globalAlpha=alpha*(-Math.expm1(-depth));
    c.drawImage(strip,along,-1.55*w,6,3.1*w);
  }
  c.restore();
}
