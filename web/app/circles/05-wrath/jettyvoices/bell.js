import { oval,stroke } from "../../../cast/company/drawing.js";
import { swingBell } from "../../../game/compose/bronze.js";
import { polygon } from "../../../cast/upstage-company/hands.js";
import { gate,ironAt } from "./bronze.js";
const local=gate[0]-35*960;
export function drawCityTongue(c,r,bronze){
  if(r.scene!==35||!r.jettySong)return;
  const [turn,tongue]=ironAt(r.jettySong),y=gate[1]-52;
  c.save();c.translate(local,y);
  polygon(c,[[-42,1],[-25,-13],[21,-17],[36,-6],[46,-7],[47,-2],[32,-1],[20,-11],[-22,-9],[-36,4]],
    "#514436","#a08768");
  stroke(c,[[-29,-9],[-24,9],[-18,13],[19,13],[24,8],[23,-12]],"#332f2c",3.4);
  stroke(c,[[-25,8],[-18,12],[18,12],[24,7]],"#a79373",1.1);
  c.translate(0,12);c.scale(.46,.46);
  swingBell(c,bronze,turn,tongue);
  oval(c,0,1,3.4,2.1,"#b2946d");
  c.restore();
}
