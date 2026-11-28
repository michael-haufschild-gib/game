import { headMount } from "../../../effects/breath/face.js";

const ease=t=>t*t*(3-2*t);
const bound=t=>Math.max(0,Math.min(1,t));
const blend=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);

function location(lamp){
  const {point,angle}=lamp,c=Math.cos(angle),s=Math.sin(angle);
  return [point[0]+.2*c-14*s,point[1]+.2*s+14*c];
}

function gesture(state,body,b,flame){
  const {neck,angle}=headMount(state,body),c=Math.cos(angle),s=Math.sin(angle);
  const crown=[neck[0]-c+15.7*s,neck[1]-s-15.7*c];
  const side=b.windward*state.facing,grip=[flame[0]+side*8,flame[1]-9];
  const lift=ease(bound((b.phase-.32)/.68));
  const turn=angle+(side*1.19-angle)*lift;
  const holder=blend(crown,grip,lift);
  return {center:holder,angle:turn,hand:[holder[0]+1.7*Math.cos(turn),holder[1]+1.7*Math.sin(turn)],
    reach:ease(bound(b.phase/.32)),lift};
}

function followWick(motion,state,wind){
  const moving=Math.abs(wind);
  if(!motion.windCap && moving<=25)return null;
  const b=motion.windCap??={phase:0,windward:-Math.sign(wind),sheltering:false};
  if(moving>25){b.sheltering=true;b.windward=-Math.sign(wind);}
  if(moving<15)b.sheltering=false;
  const target=Number(b.sheltering),rate=target?1.30:1.08;
  const delta=Math.min(Math.abs(target-b.phase),rate*(state.dt??0));
  b.phase=state.reducedMotion?target:b.phase+Math.sign(target-b.phase)*delta;
  if(!b.phase)motion.windCap=null;
  return motion.windCap;
}

const holdsLamp=(state,body)=>state.wardrobe?.owner==="silvio" && body.lamp?.inHand && !state.action;
const crossDraught=state=>state.scene===36?state.crosswind:null;
function draughtAtWick(state,flame){
  const crosswind=crossDraught(state);
  return crosswind?.(state.actorX+flame[0]*state.facing,state.floorY+flame[1])??0;
}

// His near hand keeps the wire bail. His far hand first finds the brim on
// his head, then brings it to the side of the wick facing the moving air.
export function shelterLamp(state,body,motion){
  if(state.witnessMara)return;
  const track=state.chapelPerformance??motion;
  if(!holdsLamp(state,body)){
    track.windCap=null;return;
  }
  if(!crossDraught(state) && !track.windCap)return;
  const flame=location(body.lamp);
  const b=followWick(track,state,draughtAtWick(state,flame));
  if(b)body.windCap=gesture(state,body,b,flame);
}
