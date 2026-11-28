import { houseURL } from "../../../boot/paths.js";
import { oval,stroke } from "../../../cast/company/drawing.js";
const stock=new Map();
export const clamp=n=>Math.max(0,Math.min(1,n));
export const mix=(a,b,t)=>a+(b-a)*t;
export function image(name){
  if(!stock.has(name)&&typeof Image!=="undefined"){
    const img=new Image();img.src=houseURL("app/circles/07-violence/truckle/art/"+name+".webp");stock.set(name,img);
  }
  const img=stock.get(name);return img?.complete&&img.naturalWidth?img:null;
}
export function piece(c,name,x,y,w,h){
  const img=image(name);if(!img)return false;
  c.drawImage(img,x,y,w,h);return true;
}
export function teaCup(c,x,y,s,tilt=0){
  c.save();c.translate(x,y);c.rotate(tilt);
  if(!piece(c,"cup",-5.8,-5.5,15,12)){
    oval(c,6,-1,3.4,3.5,"#bba98f");oval(c,6,-1,1.65,1.9,"#443e3a");
    c.fillStyle="#c8b99e";c.beginPath();c.moveTo(-5.5,-4.2);c.lineTo(4.9,-4.4);
    c.lineTo(3.9,5.2);c.lineTo(-3.8,5.8);c.closePath();c.fill();
  }
  oval(c,-.5,-4.4,5.1,1.45,"#705b43");
  oval(c,-.4,-3.98+.54*(1-s.tea),4.6*(.78+.2*s.tea),.85,"#906233");
  stroke(c,[[-4.6,-4.4],[-2.6,-4.9],[0,-5],[3.2,-4.9]],"#e3d4b5",.84);c.restore();
}
export function wood(c,a,b,width,color){
  stroke(c,[a,b],"#392f2b",width+1.8);stroke(c,[a,b],color,width);
}
export const rail=(s,x)=>s.rear+(s.rim-s.rear)*(x-s.x+70)/70;
