import { registerOpening } from "./aperture.js";
import { castSheet } from "./paper.js";

// Two windows, one skyline. Dis travels by the same world-space displacement
// as Mara passes the marble arcade and comes out in the smoky chapel.
const burial=[
  [218,76],[242,58],[262,49],[282,41],[308,36],[341,40],[362,29],[397,32],
  [410,22],[448,19],[481,23],[510,16],[543,22],[563,27],[592,17],[630,24],
  [665,21],[706,15],[742,28],[773,25],[811,36],[836,43],[844,76],[840,118],
  [837,142],[824,169],[821,215],[809,242],[812,279],[796,281],[786,289],
  [746,307],[731,314],[730,328],[711,327],[685,341],[659,344],[642,361],
  [582,373],[528,377],[494,365],[466,361],[444,342],[412,334],[395,315],
  [381,313],[375,267],[346,250],[337,240],[341,230],[317,221],[293,207],
  [270,201],[268,179],[255,160],[242,152],[235,138],[233,110],
];
const chapel=[
  [497,129],[509,122],[527,124],[548,128],[566,139],[580,159],[589,176],
  [597,195],[596,215],[584,215],[576,207],[568,209],[555,209],[547,217],
  [527,214],[511,213],[508,198],[504,192],[498,188],
];
const openings=new Map([[35,registerOpening(35,burial)],[36,registerOpening(36,chapel)]]);
export function infernalCity(room,left){
  const opening=openings.get(room.scene);
  if(!opening)return null;
  const [x,,w]=opening.box;
  if(left+960<=x || left>=x+w)return null;
  const art=castSheet("necropolis");if(!art)return null;
  const fromFirst=(room.scene-35)*960;
  const drift=(left+fromFirst)*.65;
  return {...opening,art,cutEdge:room.scene===35,picture:[43-fromFirst+drift,-45,1137,477]};
}
