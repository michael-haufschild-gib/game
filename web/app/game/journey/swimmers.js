import { bodyPose } from "../../cast/company/gait.js";
import { swimHand } from "../../cast/company/gait/swimming.js";
import { waterlineAt } from "./ground.js";

const standing={moving:0,distance:0,sitting:0};

function swimmer(j,guide) {
  const get=guide?j.wasm.guide_get:j.wasm.actor_get;
  if(!get || get(4)!==7)return null;
  const locomotion={mode:7,stroke:get(18),vx:get(2),vy:get(3),brace:get(14),waterline:get(9),
    localWaterline:get(19)||get(9),swimEffort:get(20)};
  return {actorWorldX:get(0),floorY:get(1),facing:get(5),locomotion};
}
function occupied(j,guide) {
  if(guide)return 0;
  const action=j.hands?.waterPose()??j.input?.action?.pose();
  if(!action || action.phase==="approach")return 0;
  return action.hands??(action.load>.45?2:1);
}
function palm(wet,trail,state,body,far) {
  const [dx,dy]=swimHand(state,body,far);
  const x=state.actorWorldX+dx*state.facing,y=state.floorY+dy;
  const level=waterlineAt(trail,x);
  if(!Number.isFinite(level))return null;
  const line=wet.heightAt(x,level);
  return {x,y,level,depth:y+3-line,force:0};
}
function press(wet,p,last) {
  if(!p || !last || p.depth<=0 || last.level!==p.level)return;
  const dx=Math.abs(p.x-last.x),dy=p.y-last.y;
  if(dx>18 || Math.abs(dy)>18)return;
  const area=Math.min(1,p.depth/6)*Math.exp(-Math.max(0,p.depth-5)/27);
  p.force=last.force+area*(dx*.24+Math.max(0,dy)*.48);
  if(p.force<1.1)return;
  wet.touch(p.x,p.y+3,p.force,p.level);
  p.force=0;
}
export class Swimmers {
  constructor(){this.previous=[undefined,undefined];}
  wake(j,wet,guide) {
    const side=Number(guide),last=this.previous[side],s=swimmer(j,guide);
    if(!s || s.locomotion.swimEffort<.035){this.previous[side]=null;return;}
    const body=bodyPose(s,standing),busy=occupied(j,guide);
    this.previous[side]=[false,true].map(far=>{
      const p=Number(far)<busy?null:palm(wet,j.trail,s,body,far);
      press(wet,p,last?.[Number(far)]);
      return p;
    });
  }
}
