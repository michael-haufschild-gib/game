// Half-spans in the coordinate system of the painted carriers. Rotating a body
// sweeps both ends of the capsule, including beams whose central pin never moves.
const carriers = new Map([
  [1,[0,0,0,13,15]], [2,[0,0,0,18,11]], [5,[0,-5,0,18,9]],
  [10,[0,0,19,0,4]], [15,[0,-60,0,58,13]], [21,[0,0,21,0,4]],
  [29,[0,-5,23,0,10]], [31,[0,0,62,0,5]], [36,[0,4,23,0,7]],
  [400,[0,0,38,0,12]], [412,[0,0,20,0,5]], [505,[2,-2,77,0,10]],
  [601,[0,1,56,0,6]], [716,[0,-1,15,0,5]],
]);
const round = new Set([0,8,9,26]);
const floes = [[6,6,124,0,6],[-1,6,43,0,6]];

export function carrier(prop) {
  const span = prop.kind === 815 ? floes[Number(prop.id === 5)] : carriers.get(prop.kind);
  if (!span) return {x:prop.x,y:prop.y,ax:0,ay:0,r:round.has(prop.kind) ? 16 : 9,spans:false};
  const angle = prop.angle ?? 0;
  const [cx,cy,ax,ay,r] = span;
  const c = Math.cos(angle), s = Math.sin(angle);
  return {x:prop.x+cx*c-cy*s,y:prop.y+cx*s+cy*c,ax:ax*c-ay*s,ay:ax*s+ay*c,r,spans:true};
}

export function distanceToCut(body, cut) {
  const x = cut.x-body.x, y = cut.y+cut.length*0.55-body.y;
  const length = Math.max(0.001,body.ax*body.ax+body.ay*body.ay);
  const t = Math.max(-1,Math.min(1,(x*body.ax+y*body.ay)/length));
  return Math.hypot(x-body.ax*t,y-body.ay*t);
}
