import { quadratic } from "../../../scenery/kit/contact-surfaces.js";
import { polygonDistance } from "../../../scenery/kit/shape-distance.js";

export function clothEdges([a,b,c,d]) {
  return [[a,[(a[0]+b[0])/2,(a[1]+b[1])/2+3],b],
    [b,[(b[0]+c[0])/2-4,(b[1]+c[1])/2],c],
    [c,[(c[0]+d[0])/2,(c[1]+d[1])/2+5],d],
    [d,[(d[0]+a[0])/2+7,(d[1]+a[1])/2],a]];
}
export function clothDistance(q,corners) {
  const points=[corners[0]];
  for(const [a,b,c] of clothEdges(corners))quadratic(points,a,b,c);
  return polygonDistance(...q,points);
}
export const flagFace=p=>[[p.x-20,p.y-12],[p.x+19,p.y-23],[p.x+10,p.y+4],[p.x-24,p.y+18]];
export const sailFace=y=>[[1,-113],[4,-110],[41,y-394],[2,y-391]];
export const canopyFace=p=>[[347,244],[351,244],[p.x+15,p.y],[341,p.y-6]];
export const pinkFace=p=>[[414,241],[462,243],[p.x+7,p.y-3],[p.x-51,p.y+4]];
export const ecruFace=(p,hem)=>[[508,242],[p.x,p.y],[hem.x+32,hem.y+5],[hem.x-12,hem.y]];
export const curtainFace=(p,drop)=>[[632,214],[702,213],[681,p.y+drop],[625,p.y+23+drop]];
