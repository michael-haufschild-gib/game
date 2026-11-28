import { profile } from "../costume/wardrobe/art.js";
import { headwear } from "../costume/wardrobe/acting.js";
import { stampCostume } from "../../lighting/relighting/surface.js";

// In the joint sheet, the underside of the hat runs from behind the ear to
// the temple. Keep the photographed face and its collar below that seam.
const belowBrim=[[52,301],[102,283],[153,251],[207,219],[261,183],[307,152],
  [337,139],[418,139],[418,429],[51,429]];
const locks=[
  [73,229,51,168,94,105,158,85],[80,193,94,124,146,85,211,82],
  [84,159,125,87,213,72,256,90],[103,217,110,172,161,124,200,114],
  [128,208,159,151,205,124,252,120],[151,183,173,132,250,100,288,117],
  [184,174,214,140,261,119,304,124],[228,151,245,132,285,119,316,136],
];
function crown(c){
  c.beginPath();c.moveTo(63,298);
  c.bezierCurveTo(39,231,51,158,86,113);c.bezierCurveTo(120,67,178,49,233,58);
  c.bezierCurveTo(284,62,323,82,342,139);c.lineTo(303,196);c.lineTo(122,301);
  c.closePath();c.fillStyle="#655c50";c.fill();c.strokeStyle="#514a41";c.lineWidth=5;c.stroke();
  c.lineCap="round";
  for(const [x,y,a,b,d,e,f,g] of locks){
    c.beginPath();c.moveTo(x,y);c.bezierCurveTo(a,b,d,e,f,g);
    c.lineWidth=5;c.strokeStyle="#9b9080";c.stroke();
    c.lineWidth=1.5;c.strokeStyle="#c6ba9e";c.stroke();
  }
}
function uncovered(c,image,neck,angle){
  c.save();c.translate(...neck);c.rotate(angle);
  c.save();c.scale(.058,.058);c.translate(-244,-395);
  crown(c);
  c.beginPath();c.moveTo(...belowBrim[0]);
  for(const p of belowBrim.slice(1))c.lineTo(...p);
  c.closePath();c.clip();
  c.drawImage(image.sheet,51,139,367,290,51,139,367,290);
  c.restore();
  stampCostume(c,"silvio","bare",[-10.4,-19.7,20.4,23.6]);
  c.restore();
}

export function silvioProfile(c,image,state,body,neck,angle){
  if(!profile(c,neck,angle))uncovered(c,image,neck,angle);
  headwear(c,state,body,neck,angle);
}
