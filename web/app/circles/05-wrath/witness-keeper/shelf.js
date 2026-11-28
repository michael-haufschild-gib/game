import { oval,stroke } from "../../../cast/company/drawing.js";

export function receiverShelf(c){
  c.save();
  c.beginPath();c.moveTo(635,377);c.lineTo(648,369);c.lineTo(707,369);c.lineTo(700,378);
  c.closePath();c.fillStyle="#51433a";c.fill();
  stroke(c,[[635,377],[701,377],[708,369]],"#b09a76",1.6);
  stroke(c,[[642,380],[679,395],[697,380]],"#493d35",3);
  stroke(c,[[678,392],[679,419]],"#594b3d",3.4);
  stroke(c,[[646,374],[666,373],[689,374]],"#84715a",.8);
  for(const x of [642,698])oval(c,x,377,1.3,.8,"#af936a");
  c.restore();
}
