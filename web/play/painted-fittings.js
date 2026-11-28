import { sculleryDistance } from "../scullery/hit-shapes.js";
import { promptwalkDistance } from "../promptwalk/hit-shapes.js";
import { peepDistance } from "../peepshow/paint.js";
import { seatDistance } from "../reliefseat/hit-shapes.js";
import { hearingDistance } from "../hearing/hit-shapes.js";
import { curtainDistance } from "../curtaincall/hit-shapes.js";
import { courtDistance } from "../backcourt/hit-shapes.js";
import { daylightDistance } from "../daylight/hit-shapes.js";
import { payDistance } from "../paytube/hit-shapes.js";
import { ashboardDistance } from "../ashboard/hit-shapes.js";
import { hungryDistance } from "../hungry/hit-shapes.js";
import { doorDistance } from "../twodoors/hit-shapes.js";
import { chairDistance } from "../chairlight/hit-shapes.js";
import { roofDistance } from "../roofseam/words.js";
import { gunwaleDistance } from "../gunwale/words.js";
import { truckleDistance } from "../truckle/words.js";
import { sleeveDistance } from "../icehands/words.js";
import { shirtDistance } from "../lastshirt/words.js";
import { breakwaterDistance } from "../breakwater/hit-shapes.js";
import { lustDistance } from "../rigging/lust/hit-shapes.js";
import { wrathDistance } from "../rigging/wrath/hit-shapes.js";
import { violenceDistance } from "../rigging/violence/hit-shapes.js";
import { fraudDistance } from "../rigging/fraud/hit-shapes.js";
import { ashwoodDistance } from "../ashwood/hit-shapes.js";
import { gluttonyDistance } from "../rigging/gluttony/hit-shapes.js";
import { greedDistance } from "../rigging/greed/hit-shapes.js";
import { heresyDistance } from "../rigging/heresy/hit-shapes.js";
import { treacheryDistance } from "../rigging/treachery/hit-shapes.js";
import { supperDistance } from "../supper/hit-shapes.js";
import { understudyDistance } from "../understudy/hit-shapes.js";
import { windDistance } from "../windwalk/surfaces.js";
import { wicketDistance } from "../wicket/hit-shapes.js";
import { woodlandDistance } from "../woodland/hit-shapes.js";
import { controlLine } from "../rigging/control-lines.js";
import { limboDistance } from "../rigging/limbo-hit.js";
import { spanDistance } from "./shape-distance.js";

const chapters=[null,lustDistance,gluttonyDistance,greedDistance,wrathDistance,
  heresyDistance,violenceDistance,fraudDistance,treacheryDistance];
const workshops={11:ashwoodDistance,12:supperDistance,13:breakwaterDistance,14:wicketDistance,15:woodlandDistance,
  16:windDistance,17:understudyDistance,18:sculleryDistance,19:promptwalkDistance,20:peepDistance,21:seatDistance,
  22:hearingDistance,23:curtainDistance,24:courtDistance,25:daylightDistance,26:ashboardDistance,27:payDistance,28:hungryDistance,30:chairDistance,32:doorDistance,35:shirtDistance,36:roofDistance,38:gunwaleDistance,40:truckleDistance,41:sleeveDistance};

function surface(state,p,props,x,y) {
  if(p.kind>=900)return workshops[Math.floor(p.kind/100)]?.(p,props,x,y,state) ?? Infinity;
  if(state.scene<7)return limboDistance(state.scene,p,props,x,y,state);
  return chapters[Math.floor(state.scene/7)]?.(p,props,x,y,state) ?? Infinity;
}

export function paintedDistance(state,p,props,grip,x,y) {
  const points=grip.rigged?controlLine(state.scene,p,grip):[];
  const cord=Math.min(...points.slice(1).map((to,i)=>spanDistance(x,y,points[i],to)-1.4));
  const material=surface(state,p,props,x,y);
  return Math.min(cord,material);
}
