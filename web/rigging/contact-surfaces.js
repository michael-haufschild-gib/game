import { polygonDistance, spanDistance, unrotate } from "../play/shape-distance.js";

export const xy=p=>[p.x,p.y];
export const point=(x,y)=>({x,y});
export const local=(p,x,y,angle=0)=>unrotate(x,y,{x:p.x,y:p.y,angle});

export function bar(q,from,to,width=1) {
  return Math.max(0,spanDistance(...q,from,to)-width/2);
}
export function line(q,points,width=1) {
  let best=Infinity;
  for(let i=1;i<points.length;i++)best=Math.min(best,bar(q,points[i-1],points[i],width));
  return best;
}
export function box(q,left,top,right,bottom) {
  return Math.hypot(Math.max(left-q[0],0,q[0]-right),Math.max(top-q[1],0,q[1]-bottom));
}
export function silhouette(q,outline,width=1,height=width) {
  if(width===height && width>0)return width*outline.distance([q[0]/width,q[1]/width]);
  return polygonDistance(...q,outline.points.map(([x,y])=>[width*x,height*y]));
}
const ring=Array.from({length:32},(_,i)=>[Math.cos(i*Math.PI/16),Math.sin(i*Math.PI/16)]);
export function oval(q,x,y,rx,ry) {
  return polygonDistance(q[0]-x,q[1]-y,ring.map(([a,b])=>[rx*a,ry*b]));
}

// The painters and the picker use the same SVG outline. A quadratic curve
// is flattened to within a quarter stage pixel by adaptive subdivision.
export function quadratic(points,a,b,c) {
  if(Math.hypot(2*b[0]-a[0]-c[0],2*b[1]-a[1]-c[1])<=1){
    points.push(c);
    return;
  }
  const ab=mid(a,b),bc=mid(b,c),m=mid(ab,bc);
  quadratic(points,a,ab,m);
  quadratic(points,m,bc,c);
}
function mid(a,b){return [(a[0]+b[0])/2,(a[1]+b[1])/2];}

export function cutout(svg) {
  const tokens=svg.match(/[A-Za-z]|[+-]?(?:\d*\.\d+|\d+)/gu);
  const points=[];
  let i=0,verb="M";
  const pair=()=>[Number(tokens[i++]),Number(tokens[i++])];
  while(i<tokens.length){
    if(/^[A-Za-z]$/u.test(tokens[i]))verb=tokens[i++];
    if(verb==="Z")break;
    if(verb==="Q")quadratic(points,points.at(-1),pair(),pair());
    else if(verb==="M" || verb==="L")points.push(pair());
    else throw new Error("Unexpected working outline command "+verb);
  }
  return {svg,points,distance:q=>polygonDistance(...q,points)};
}
