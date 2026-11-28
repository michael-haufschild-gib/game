import { polygonDistance } from "../../../scenery/kit/shape-distance.js";
import { paperEdge } from "./fittings.js";
import { eyeHeight,pane } from "./sight.js";
import { bar,oval } from "../../../scenery/kit/contact-surfaces.js";
export function daylightDistance(p,props,x,y,state){
  const local=[x-p.x,y-p.y];
  if(!p.visible)return Infinity;
  if(p.kind===2500||p.kind===2501)return bar(local,[-9,1],[8,-2],2.3);
  if(p.kind===2502)return bar(local,[-10,0],[11,0],3.7);
  if(p.kind===2503){
    const points=state?.daylight?.points;
    if(!points)return oval(local,0,0,5,7);
    return polygonDistance(x,y,[...points,...paperEdge(points).reverse()]);
  }
  if(p.kind===2504)return bar(local,[-3,5],[4,-4],1.5);
  if(p.kind===2505)return Math.min(oval(local,0,0,11,5),pane.distance([local[0],local[1]+eyeHeight]));
  return Infinity;
}
