export const flatOutline = [
  [-16,3],[-17,-62],[-15,-114],[-13,-131],[-8,-133],[-2,-146],[4,-138],
  [10,-137],[18,-121],[19,-58],[16,2],
];

function shaft(prop) {
  const length=prop.kind===13?104:147.5;
  return [length*Math.cos(prop.angle),length*Math.sin(prop.angle)];
}
export function braceEnds(prop) {
  const [dx,dy]=shaft(prop);
  return [[prop.x,prop.y],[prop.x+dx,prop.y+dy]];
}
export function braceGrip(prop) {
  const [dx,dy]=shaft(prop);
  return {x:prop.x+.28*dx,y:prop.y+.28*dy,rigged:false};
}
