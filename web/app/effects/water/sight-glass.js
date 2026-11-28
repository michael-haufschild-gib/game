import { basinLine } from "./vessel.js";
import { lightBelow } from "./refraction.js";
import { aboveBasin } from "../../scenery/practicals/over-water.js";
import { stroke } from "../../scenery/kit/material.js";

function lip(c,points,bottom){
  c.beginPath();
  for(const [x,y] of points)c.lineTo(x,y);
  c.lineTo(points.at(-1)[0],bottom);c.lineTo(points[0][0],bottom);c.closePath();c.clip();
}
// A ray through the wet face sees the dry paper behind it. The front cell
// is shallow: only the small angular perturbation from the free surface is
// visible. Work in local glass coordinates, with both ends clamped to glass.
function refract(c,card,points,width,top,bottom){
  const [left]=points[0],sx=card.width/width;
  for(let i=1;i<points.length;i++){
    const [u,h]=points[i-1],[v,k]=points[i],dx=v-u;
    const grade=(k-h)/dx,angle=Math.atan(grade);
    const turn=angle-Math.asin(Math.sin(angle)/1.333);
    const shift=13*Math.tan(turn);
    const source=Math.max(0,Math.min(width-dx,u-left+shift));
    const bend=Math.min(3.5,Math.max(-3.5,shift*.36));
    c.drawImage(card,source*sx,0,dx*sx,card.height,u,top+bend,dx+.18,bottom-top);
  }
}
export function ochreGlass(c,card,box,level,field,room){
  if(field?.depth===0)return;
  const [x,y,w,h]=box,bottom=y+h,points=basinLine(x,x+w,level,field);
  const high=Math.min(...points.map(p=>p[1]));
  if(high>=bottom)return;
  c.save();lip(c,points,bottom);
  refract(c,card,points,w,y,bottom);
  const water=c.createLinearGradient(0,high,0,bottom);
  water.addColorStop(0,"rgba(139,79,53,.20)");water.addColorStop(.35,"rgba(114,64,48,.39)");
  water.addColorStop(1,"rgba(62,38,35,.67)");c.fillStyle=water;c.fillRect(x,y,w,h);
  for(const lamp of aboveBasin(room))lightBelow(c,points,bottom,lamp);
  stroke(c,points,"rgba(228,180,137,.83)",1.2);
  c.restore();
}
