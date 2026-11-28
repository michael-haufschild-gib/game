import { polygonDistance } from "../../../scenery/kit/shape-distance.js";

export function ribbonEdges(x,y,wind,phase) {
  const curl=Math.sin(phase)*3;
  return [
    [[x,y-2],[x+wind*.36,y+5+curl],[x+wind*.58,y-5],[x+wind,y+curl-1]],
    [[x+wind-1,y+curl+2],[x+wind*.57,y-2],[x+wind*.38,y+10+curl],[x,y+3]],
  ];
}
function curve([a,b,c,d],t){
  const u=1-t;
  return [0,1].map(i=>u**3*a[i]+3*u*u*t*b[i]+3*u*t*t*c[i]+t**3*d[i]);
}
export function ribbonDistance(q,p,wind,phase){
  const pts=ribbonEdges(p.x,p.y,wind,phase).flatMap(edge=>Array.from({length:13},(_,i)=>curve(edge,i/12)));
  return polygonDistance(...q,pts);
}
