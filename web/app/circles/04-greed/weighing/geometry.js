import { polygonDistance,spanDistance } from "../../../scenery/kit/shape-distance.js";

// The painted weighing bench. The beam ends at its two tips, the tare slug
// reads true over the public scratch, and the box and the bowls rest on their
// own boards whenever they are off the bronze.
export const bench={tips:[355,591],scratch:481.4,boards:{box:[265,311],bowls:[656,715]},boardY:424};

export const vessels=[
  {width:50,foot:17,body:"#744531",rim:"#bd936c"},
  {width:46,foot:9,body:"#74695a",rim:"#d0b690"},
  {width:42,foot:1,body:"#9a7549",rim:"#c6a779"},
];
const profile=[[-.5,.16],[-.44,.05],[-.22,0],[.24,0],[.45,.05],[.5,.17],[.47,.35],[.35,.69],
  [.23,.91],[.21,.985],[.12,1],[-.18,1],[-.23,.95],[-.25,.88],[-.35,.69],[-.47,.35]];
export function vesselPoints(v){
  return profile.map(([x,y])=>[v.width*x,v.foot+(y-1)*v.width*.5]);
}
const shapes=vessels.map(vesselPoints);
export const nestedDistance=q=>Math.min(...shapes.map(shape=>polygonDistance(...q,shape)));
export const panEar=p=>({x:p.x+(p.id===0?-29:29),y:p.y+11,rigged:false});
export function earDistance(q,side){
  const ring=Math.abs(Math.hypot((q[0]-side*29)/3.6,(q[1]-11)/3.1)-1)*3.1;
  return Math.min(Math.max(0,ring-1.3),Math.max(0,spanDistance(...q,[side*23,14],[side*28,13])-1.5));
}
const boxOutline=[[-22,-12],[-15,-17],[16,-17],[23,-11],[24,9],[17,14],[-17,14],[-22,10]];
export const chestDistance=q=>polygonDistance(...q,boxOutline);
export function drawerDistance(slip,box,x,y){
  if(!slip.visible || box.state!==2)return Infinity;
  const edge=Math.min(28,box.x-22-slip.x);
  if(edge<=-2)return Infinity;
  return polygonDistance(x-slip.x,y-slip.y,[[-2,1],[0,-2],[edge,-3],[edge,4],[0,6]]);
}

// The front of the nested load takes precedence over its sling. Both bronze
// ears project beyond the load, giving the hangers their own purchase.
export function weighingFront(state,props,x,y){
  if(state.scene!==21)return null;
  const [, , ,box,bowls,slip]=props;
  if(slip.interactive && drawerDistance(slip,box,x,y)===0)return slip;
  if(box.state===2 && chestDistance([x-box.x,y-box.y])===0)return box;
  if(bowls.state===2 && nestedDistance([x-bowls.x,y-bowls.y])===0)return bowls;
  return null;
}
