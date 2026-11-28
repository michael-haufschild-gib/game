import { joint } from "../../../cast/company/gait.js";
import { oval,stroke } from "../../../cast/company/drawing.js";
import { workingSleeve } from "../../../cast/company/working-sleeves.js";
import { performer,residentLamps } from "../../../engine/performers.js";

// The household sheet already contains the white folded paper in the rust
// pocket. Only its upturned corner and the thumb over its edge are in front.
function protect(c,p){
  c.save();c.translate(p.x,p.y);c.scale(p.facing*p.size*p.profile,p.size);c.translate(p.lean,p.dip);
  const [x,y]=p.far;
  stroke(c,[[x-1.7,y-2.2],[x+3.1,y-3.2],[x+3.7,y-.9]],"#b9a387",1.25);
  stroke(c,[[x+.6,y-1.9],[x+2.9,y-2.5]],"#746454",.45);
  c.beginPath();c.ellipse(x-1,y-.6,5.7,4.7,-.28,0,Math.PI*2);c.clip();
  const elbow=joint([-4,-49],p.far,16.5,16.5,1);
  if(!workingSleeve(c,"girl",[-4,-49],elbow,p.far,false))oval(c,x-.5,y,2.1,1.4,"#ac876e");
  c.restore();
}
export function originalUnderThumb(c,p){
  performer(c,p.x,p.y,p.size,ink=>protect(ink,p),residentLamps(c));
}
