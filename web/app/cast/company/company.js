import { advanceGait } from "./gait/walking.js";
import { smooth } from "./drawing.js";
import { actorPose,drawActor } from "./mara.js";
import { loadActor } from "./mara-parts.js";
import { copyists, lastKitchen, witnessBoards } from "./lower-company.js";
import { carter, deposition, kitchen, usher } from "./upper-company.js";
import { handling } from "./tools.js";
import { drawDrama } from "../../game/drama/painter.js";
import { drawFishTicket } from "../../arcs/andri/painter.js";
import { drawWornPaper } from "../../circles/05-wrath/apparatus/deposition.js";
import { drawSupperParcel } from "../../arcs/supper/parcel.js";
import { wornFan } from "../../circles/06-heresy/apparatus/survey-art.js";
import { promptLantern } from "../../scenery/practicals/prompt/lantern.js";
import { carriedSource } from "../../lighting/relighting/lights.js";
import { onCoat } from "../../circles/07-violence/boardends/paint.js";
import { livingMouth } from "../../effects/breath/face.js";

// These are physical work sites. An adjacent set does not acquire a second
// copy of the same person simply because its scenery enters the camera.
const SITES=new Map([[0,usher],[3,usher],[14,kitchen],[19,kitchen],
  [22,carter],[26,carter],[28,deposition],[32,deposition],[42,witnessBoards],
  [46,witnessBoards],[49,copyists],[53,copyists],[56,lastKitchen],[60,lastKitchen]]);

function travellingGuide(s) {
  const p=s.companion;
  return {...s,actorX:p.x,actorWorldX:p.worldX, floorY:p.feetY,
    facing:p.facing,action:p.action??null,locomotion:p,isEpilogue:false,carriesLight:s.promptBearer==="silvio" };
}
function pinnedGuide(s,p) {
  const action={phase:"offer",load:.2,handWorldX:s.origin+(p.leafHand?.x??p.touchX),handY:p.leafHand?.y??p.reachY};
  const extending=p.pose==="offer" || s.wardrobe?.offer>0;
  return {...s,action:extending?action:null,actorX:p.x,actorWorldX:s.origin+p.x,floorY:p.feetY,
    facing:p.facing,locomotion:{...p.locomotion,vx:0,mode:0},carriesLight:s.promptBearer==="silvio"};
}

function repose(state,motion) {
  const sill=state.drama?.players.find((person)=>person.role==="sill");
  const onSill=state.drama?.resting && sill && Math.abs(sill.x-state.actorX)<49;
  const seated=state.drama?.boardSeat || onSill;
  const settle=Number(Boolean(seated && !state.action && state.locomotion?.mode===0));
  motion.sitting += (settle-motion.sitting)*(1-Math.exp(-state.dt*5));
}

function performance(state,motion,image) {
  const body=actorPose(state,motion);
  return {state,body,paint:ctx=>drawActor(ctx,state,motion,image,body)};
}
function guideAt(s,company) {
  const p=s.drama?.players.find(person=>person.role==="silvio");
  if(!p && !s.companion)return null;
  const state=p?pinnedGuide(s,p):travellingGuide(s);
  advanceGait(company.guideMotion,state);
  if(p)company.guideMotion.moving=0;
  else company.guideMotion.sitting=s.chairlight?.silvioSeat??0;
  return performance(state,company.guideMotion,company.silvio);
}
function maraAt(s,company) {
  if(s.showMara===false)return null;
  const state={...s,action:s.actorAction??s.action,witnessMara:true,readingSole:s.drama?.turnedFoot,carriesLight:s.promptBearer==="mara"};
  advanceGait(company.motion,state);repose(state,company.motion);
  return performance(state,company.motion,company.mara);
}
function stage(ctx,run) {
  const {s,guide,mara}=run;
  ctx.save();
  if (!s.drama?.hasResidents || s.drama.keepTableau) SITES.get(s.scene)?.(ctx,s);
  drawDrama(ctx,s,guide?.paint);
  if(s.companion)guide?.paint(ctx);
  if(mara) {
    mara.paint(ctx);
    onCoat(ctx,s);
    drawWornPaper(ctx,s);
    wornFan(ctx,s);
    drawFishTicket(ctx,s);
    drawSupperParcel(ctx,s);
  }
  if(s.promptAt)promptLantern(ctx,s.promptAt.x,s.promptAt.y);
  ctx.restore();
}

function roomAt(state,company) {
  const target=Number(state.complete),old=company.responses.get(state.scene)??target;
  const settled=old+(target-old)*(1-Math.exp(-state.dt*5));
  company.responses.set(state.scene,settled);
  const s={...state,floor:423,station:state.scene%7,t:state.reducedMotion?1.25:state.time,
    settled:smooth(settled),progress:state.complete?1:state.progress};
  return {s,guide:guideAt(s,company),mara:maraAt(s,company)};
}
function promptIn(run) {
  const bearer=run.s.promptBearer==="silvio"?run.guide:run.mara;
  const wick=carriedSource(bearer?.state??run.s,bearer?.body.lamp)[0];
  return wick?{scene:run.s.scene,wick}:null;
}
export async function createCompany() {
  const [mara,silvio] = await Promise.all([loadActor("mara"),loadActor("silvio")]);
  const motion={distance:0,moving:0,sitting:0};
  const cast={mara,silvio,guideMotion:{distance:0,moving:0},motion,responses:new Map()};
  const runs=new Map();
  return {
    prepare(frame) {
      runs.clear();
      let prompt=null;
      for(const room of frame.locations??[frame]) {
        const run=roomAt({...frame,...room},cast);
        runs.set(room.scene,run);
        prompt??=promptIn(run);
      }
      if(prompt)for(const {mara,guide} of runs.values()){
        if(mara)mara.state.carriedPractical=prompt;
        if(guide)guide.state.carriedPractical=prompt;
      }
      return prompt;
    },
    draw(ctx, state) {
      stage(ctx,runs.get(state.scene)??roomAt(state,cast));
    },
    livingMouth() {
      for(const {mara} of runs.values())if(mara)return livingMouth(mara.state,mara.body);
      return null;
    },
    grip(ctx, state) {
      const action=state.actorAction??state.action;
      if (action && state.showMara !== false) handling(ctx, action, state.origin);
    },
  };
}
