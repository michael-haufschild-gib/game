import { sculleryDistance } from "../../circles/03-gluttony/scullery/hit-shapes.js";
import { promptwalkDistance } from "../../circles/02-lust/promptwalk/hit-shapes.js";
import { peepDistance } from "../../circles/06-heresy/peepshow/paint.js";
import { seatDistance } from "../../circles/04-greed/reliefseat/hit-shapes.js";
import { hearingDistance } from "../../circles/05-wrath/hearing/hit-shapes.js";
import { curtainDistance } from "../../circles/07-violence/curtaincall/hit-shapes.js";
import { courtDistance } from "../../circles/08-fraud/backcourt/hit-shapes.js";
import { daylightDistance } from "../../circles/09-treachery/daylight/hit-shapes.js";
import { payDistance } from "../../circles/04-greed/paytube/hit-shapes.js";
import { ashboardDistance } from "../../circles/07-violence/ashboard/hit-shapes.js";
import { hungryDistance } from "../../circles/03-gluttony/hungry/hit-shapes.js";
import { doorDistance } from "../../circles/08-fraud/twodoors/hit-shapes.js";
import { chairDistance } from "../../circles/06-heresy/chairlight/hit-shapes.js";
import { roofDistance } from "../../circles/02-lust/roofseam/words.js";
import { gunwaleDistance } from "../../circles/05-wrath/gunwale/words.js";
import { truckleDistance } from "../../circles/07-violence/truckle/words.js";
import { sleeveDistance } from "../../circles/09-treachery/icehands/words.js";
import { shirtDistance } from "../../circles/06-heresy/lastshirt/words.js";
import { breakwaterDistance } from "../../circles/09-treachery/breakwater/hit-shapes.js";
import { lustDistance } from "../../circles/02-lust/apparatus/hit-shapes.js";
import { wrathDistance } from "../../circles/05-wrath/apparatus/hit-shapes.js";
import { violenceDistance } from "../../circles/07-violence/apparatus/hit-shapes.js";
import { fraudDistance } from "../../circles/08-fraud/apparatus/hit-shapes.js";
import { ashwoodDistance } from "../../circles/07-violence/ashwood/hit-shapes.js";
import { gluttonyDistance } from "../../circles/03-gluttony/apparatus/hit-shapes.js";
import { greedDistance } from "../../circles/04-greed/apparatus/hit-shapes.js";
import { heresyDistance } from "../../circles/06-heresy/apparatus/hit-shapes.js";
import { treacheryDistance } from "../../circles/09-treachery/apparatus/hit-shapes.js";
import { supperDistance } from "../../arcs/supper/hit-shapes.js";
import { understudyDistance } from "../../circles/01-limbo/understudy/hit-shapes.js";
import { windDistance } from "../../circles/02-lust/windwalk/surfaces.js";
import { wicketDistance } from "../../circles/08-fraud/wicket/hit-shapes.js";
import { woodlandDistance } from "../../circles/07-violence/woodland/hit-shapes.js";
import { controlLine } from "../../scenery/kit/control-lines.js";
import { limboDistance } from "../../circles/01-limbo/apparatus/limbo-hit.js";
import { spanDistance } from "../../scenery/kit/shape-distance.js";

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
