import { inkPoint } from "../../circles/03-gluttony/apparatus/linen-mesh.js";

// The painters and the contact sweep share the upper, visible edges of the cloth.
export function ashCrown(tip){
  return [[387,292],[453,263],[tip.x,tip.y]];
}
export const gutterRim=[[-65,-12],[-25,-8],[8,-5],[40,-4],[66,0]];
export function feastEdges(seam,linen){
  const rims=[[[-82,-11],[-5,-14],[2,-8]],[[0,-10],[65,-15]]];
  return rims.map((rim,panel)=>rim.map(([x,y])=>inkPoint(linen,panel,x,y)??[x+(panel?seam.x:452),y+248]));
}
