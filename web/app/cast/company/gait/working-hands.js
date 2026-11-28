import { paintedDistance } from "../../../game/journey/painted-fittings.js";
import { controlLine } from "../../../scenery/kit/control-lines.js";
import { bracingThumb } from "../../../circles/08-fraud/forged-ink/hands.js";

const local=(s,x,y)=>[(x-s.actorWorldX)*s.facing,y-s.floorY];
const reaches=(b,[x,y])=>Math.hypot(x-b.shoulder[0]+2.5,y-b.shoulder[1]-1)<=38;

function towards(state,body,hand,x,y){
  const at=local(state,x,y),dx=at[0]-hand[0],dy=at[1]-hand[1],len=Math.hypot(dx,dy);
  if(len<1)return null;
  for(const distance of [12,8,5]){
    const share=Math.min(.85,distance/len);
    const palm=[hand[0]+dx*share,hand[1]+dy*share];
    if(reaches(body,palm))return palm;
  }
  return null;
}

function lineHand(state,body,near,action){
  switch(action.tool){
    case "tackle":return towards(state,body,near,action.pivotWorldX,action.pivotY);
    case "hook":return towards(state,body,near,action.contactWorldX-2,action.contactY-4);
    case "haul-line":return towards(state,body,near,action.beltWorldX,action.beltY);
    default:return null;
  }
}

function materialHand(s,body,near,a){
  const p=s.props?.[a.propId];
  if(!p || !Number.isFinite(a.gripWorldX))return null;
  const grip={x:a.gripWorldX-s.origin,y:a.gripY,rigged:a.rigged};
  if(Math.hypot(a.handWorldX-a.gripWorldX,a.handY-a.gripY)>3)return null;
  const route=grip.rigged?controlLine(s.scene,p,grip):[];
  if(route.length>1){
    const [x,y]=route.at(-2);
    return towards(s,body,near,s.origin+x,y);
  }
  for(const [dx,dy] of [[-10,0],[-6,-7],[0,-9],[8,0],[-4,5],[0,5]]){
    const x=grip.x+dx*s.facing,y=grip.y+dy, palm=local(s,s.origin+x,y);
    if(reaches(body,palm) && paintedDistance(s,p,s.props,grip,x,y)<1.1)return palm;
  }
  return null;
}

export function workingHand(state,body,far){
  const a=state.action;
  if(!a || a.phase==="approach")return null;
  const hands=a.hands??(a.load>.45?2:1);
  if(hands<=Number(far))return null;
  const near=local(state,a.handWorldX,a.handY);
  if(!far)return near;
  if(Number.isFinite(a.otherWorldX))return local(state,a.otherWorldX,a.otherY);
  const stacked=[near[0]-2.7,near[1]+1.2];
  if(!a.contacted)return stacked;
  return bracingThumb(state,body)??lineHand(state,body,near,a)??materialHand(state,body,near,a)??stacked;
}
