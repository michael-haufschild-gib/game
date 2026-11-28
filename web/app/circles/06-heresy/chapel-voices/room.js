import { chapelPart } from "../chapel-stock/geometry.js";
import { costumePoint,recital } from "../chapel-stock/recital.js";
import { listeningEar } from "../../../audio/acoustics/pipe-space.js";
import { rawToWorldY } from "../../../scenery/plates/registration.js";

const nicheX=833, shelfY=rawToWorldY(36,nicheX,312);

export function chapelSites(state){
  const [vent,,door,,,book]=state.props;
  const pose=recital(state);
  const inNiche=(u,v)=>{
    const [x,y]=costumePoint(u,v,pose);
    return [state.origin+nicheX+x,shelfY+y];
  };
  const leaf=chapelPart(door,state.props);
  const {props,wardrobe,seatShadowX,complete}=state;
  const still=state.reducedMotion?pose:recital({props,wardrobe,seatShadowX,complete,reducedMotion:true});
  return {mouth:inNiche(.48,.39),slip:inNiche(.59,.757),
    clasp:[state.origin+book.x,book.y],clevis:[state.origin+vent.x,vent.y-43],
    panel:[state.origin+leaf.x-leaf.w,leaf.y,leaf.w,leaf.h],ear:listeningEar(state),
    stroke:pose.wrist[0]-still.wrist[0]};
}

// Path length through the visible face of the turning wooden door. A path
// over the lintel or wholly on one side hears the direct voice.
function interval(a,b,low,high){
  if(a===b)return a>=low && a<=high?[-Infinity,Infinity]:[1,0];
  const p=(low-a)/(b-a),q=(high-a)/(b-a);
  return [Math.min(p,q),Math.max(p,q)];
}

export function chapelTransfer(sites,site){
  const [x,y]=sites[site],[ex,ey]=sites.ear,[left,top,width,height]=sites.panel;
  const dx=x-ex,dy=y-ey,r=Math.hypot(dx,dy);
  const [ax,bx]=interval(ex,x,left,left+width),[ay,by]=interval(ey,y,top,top+height);
  const path=Math.max(0,Math.min(1,bx,by)-Math.max(0,ax,ay))*r;
  const shadow=1-Math.exp(-path/26),near=1/Math.hypot(1,r/129);
  return {range:r,gain:near*(1-.57*shadow),pan:.8*Math.tanh(dx/143),
    cutoff:(1260+1440*near)*(1-.54*shadow),send:.055+.13*(1-near)};
}
