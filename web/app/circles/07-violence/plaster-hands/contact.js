import { handCast,lampOffset,paperPoint,stagePoint } from "./registration.js";
import { alphaDistance,castStock } from "./stock.js";
import { ballastDistance } from "../../../scenery/kit/ballast-outline.js";
import { bar } from "../../../scenery/kit/contact-surfaces.js";

export function castDistance(p,x,y){
  const definition=handCast(p);
  if(!definition)return Infinity;
  const local=paperPoint(p,x,y),stock=castStock();
  const px=stock?alphaDistance(stock.profiles[p.id-6],local):definition.shape.distance(local);
  return px*definition.scale;
}
// Hands overlap some wire eyes and the branch. A gap between fingers
// belongs to what shows through it; an opaque knuckle belongs to its owner.
export function plasterFront(state,props,x,y){
  if(state.scene!==43)return null;
  for(let i=8;i>=6;i--){
    const p=props[i];
    if(p?.visible && castDistance(p,x,y)===0)return foregroundLoad(props,x,y)??p;
  }
  return null;
}
function foregroundLoad([tree,weight],x,y){
  if(ballastDistance([x-weight.x,y-weight.y],.53)===0 ||
    bar([x,y],[weight.x,351],[weight.x,weight.y-4],1.45)===0)return weight;
  return bar([x,y],[tree.x+15,351],[tree.x-72,351],4.8)===0?tree:null;
}
export function plasterGrip(scene,p){
  if(scene!==43)return null;
  if(p.id===2)return {x:p.x+lampOffset[0]-.75*25,y:p.y+lampOffset[1]-.75*7,rigged:false};
  const cast=handCast(p);
  if(!cast)return null;
  const [x,y]=stagePoint(p,cast.touch);
  return {x,y,rigged:false};
}
