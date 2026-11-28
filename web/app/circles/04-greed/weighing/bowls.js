import { propPicture } from "../../../scenery/plates/prop-picture.js";
import { vessels,vesselPoints } from "./geometry.js";

function outline(c,v){
  c.beginPath();const pts=vesselPoints(v);
  c.moveTo(...pts[0]);for(const point of pts.slice(1))c.lineTo(...point);c.closePath();
}
function crock(c,v,art,i){
  const w=v.width,h=w*.5,top=v.foot-h;
  if(art){c.drawImage(art,i*256+2,3,252,126,-w/2,top,w,h);return;}
  outline(c,v);c.fillStyle=v.body;c.fill();c.strokeStyle=v.rim;c.lineWidth=.65;c.stroke();
  c.beginPath();c.ellipse(0,top+h*.14,w*.47,h*.13,0,0,Math.PI*2);
  c.fillStyle="#443931";c.fill();c.stroke();
}
function face(c,v){
  const w=v.width,h=w*.5,top=v.foot-h;
  c.beginPath();c.moveTo(-w*.51,top+h*.15);
  c.bezierCurveTo(-w*.43,top+h*.32,w*.39,top+h*.32,w*.51,top+h*.14);
  c.lineTo(w*.51,v.foot+1);c.lineTo(-w*.51,v.foot+1);c.closePath();c.clip();
}
export function nest(c,prop){
  const art=propPicture("neris-three-bowls");
  c.save();c.translate(prop.x,prop.y);
  for(const [i,v] of vessels.entries())crock(c,v,art,i);
  // The near walls obscure the foot of the vessel within each one.
  for(const i of [1,0]){
    const v=vessels[i];c.save();face(c,v);crock(c,v,art,i);c.restore();
  }
  c.restore();
}
