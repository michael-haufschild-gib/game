import { polygonDistance } from "../../../scenery/kit/shape-distance.js";
import { local } from "../../../scenery/kit/contact-surfaces.js";

export function packetEdges(w,h){
  return [[-w,-h+2],[-w+4,-h-1],[w-3,-h],[w,-h+3],[w-1,h],[2,h-1],[-w+1,h]];
}
export function rubbingDistance(p,all,q,s){
  const pins=s.scene===32?[all[3],all[4]]:[all[9]];
  const pressing=p.state===1&&pins.some(a=>a&&Math.hypot(p.x-a.x,p.y-a.y)<29);
  const open=pressing||p.state===2;
  return polygonDistance(...local(p,...q),packetEdges(open?25:10.5,open?25:7.6));
}
