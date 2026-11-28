import { spanDistance } from "../../../scenery/kit/shape-distance.js";
export function chairDistance(p,props,x,y){
  if(p.kind===3000||p.kind===3001)return spanDistance(x,y,[p.x-4,p.y-2],[p.x+5,p.y+2])-2.3;
  if(p.kind===3002)return Math.hypot(x-p.x,y-p.y)-4.4;
  if(p.kind===3003)return 10.6*(Math.hypot((x-p.x)/18,(y-p.y)/10.6)-1);
  if(p.kind===3004)return spanDistance(x,y,[p.x-10,p.y+2],[p.x+4,p.y-1])-2.6;
  if(p.kind===3005)return spanDistance(x,y,[p.x-8,p.y+2],[p.x+8,p.y-2])-2.9;
  return Infinity;
}
