import { ease,blend,pin } from "./score.js";
import { girlsBoards } from "./load.js";
import { floorAt } from "../../../cast/ensemble/floor.js";

function setPalm(body,world,far=false){
  const p=[(world.x-body.x)/(body.size*body.facing)-body.lean,(world.y-body.y)/body.size-body.dip];
  if(far)body.far=p;else body.hand=p;
}
export function easternPalm(phase,x){
  if(phase===5){
    const t=ease((x-809)/36);
    return pin(blend(790,829,t),blend(389,386,t));
  }
  if(phase===4)return pin(790,389);
  return pin(x-9,394);
}
function outreach(turn,p,other,x,y){

  if(turn?.initial===4 && turn.phase==="reach"){
    const offer=ease(turn.progress/.62);
    p=pin(blend(x-10,790,offer),blend(y-29,389,offer));
    other=pin(blend(x+2,794,offer),blend(y-30,384,offer));
  }
  if(turn?.initial===6 && turn.mark.boardTo===5 && turn.phase==="reach"){
    const take=ease(turn.progress/.65);
    p=pin(blend(p.x,829,take),blend(p.y,386,take));
    other=pin(blend(other.x,819,take),blend(other.y,382,take));
  }
  return [p,other];
}
function gloves(x,y,phase){
  const p=easternPalm(phase,x),other=pin(x+2,y-30);
  if(phase!==5)return [p,other];
  const [a,b]=girlsBoards(x),t=ease((x-809)/36);
  return [pin(p.x,Math.min(p.y,a.y+1)),pin(blend(b.x+15,b.x-5,t),b.y-1)];
}
function bodyAt(house,y){
  const x=house.girl,size=.92,phase=house.phase,bearing=phase===5;
  const angle=house.travelling?Math.sin((x-809)*Math.PI/9.6):0;
  return {x,y,size,facing:-1,profile:1,lean:bearing?1.7:.4,dip:bearing?3.3:1.2,
    head:bearing?.29:phase<6?.17:-.12,stance:2,travel:Number(house.travelling),
    soles:[[-6-3*angle,-1-Math.max(0,angle)*2.1],[6+3*angle,-1-Math.max(0,-angle)*2.1]]};
}
export function girlAt(stage,house,j,area){
  const girl=stage.players.find(p=>p.role==="child");
  if(!girl)return;
  const x=house.girl,y=floorAt(j.trail.terrain(area),area*960+x),body=bodyAt(house,y);
  const [near,far]=gloves(x,y,house.phase);
  const [p,other]=outreach(j.drama.exchange,near,far,x,y);
  setPalm(body,p);setPalm(body,other,true);
  Object.assign(girl,{x,feetY:y,scale:body.size,facing:-1,body,touchX:p.x,reachY:p.y});
}
