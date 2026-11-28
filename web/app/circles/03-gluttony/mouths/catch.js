import { line,oval,silhouette } from "../../../scenery/kit/contact-surfaces.js";
import { kitchenParchment } from "../apparatus/outlines.js";

export const handle=[[-16,2],[-29,8],[-38,10]];
export const handleWidth=3.7;
export const rollScale=p=>.72*Math.cos(p.angle);

export function skimmerDistance(q){
  return Math.min(oval(q,0,0,18,6.8),line(q,handle,handleWidth));
}
export function oilskinDistance(p,q){
  return silhouette(q,kitchenParchment,1,rollScale(p));
}

// Once the current has laid the sheet on the mesh, both centres fall under
// one fingertip. The upper layer owns only the paper actually over the mesh.
export function oilskinFront(state,props,x,y){
  if(state.scene!==18)return null;
  const paper=props[4],basket=props[0];
  if(!paper?.visible || paper.state!==2)return null;
  if(oilskinDistance(paper,[x-paper.x,y-paper.y])===0)return paper;
  if(basket.visible && basket.interactive && skimmerDistance([x-basket.x,y-basket.y])===0)return basket;
  return null;
}
