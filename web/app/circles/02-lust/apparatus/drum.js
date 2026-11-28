import { foldedScore,listeners,strip } from "./drum-paper.js";
import { lookingGlass } from "./drum-glass.js";
import { gauzeKeeper,gauzePurchase,windingGear } from "./drum-iron.js";
import { guideNames } from "./drum-guides.js";
import { windingCord } from "./drum-drive.js";
import { curtainFace } from "./cloth-layout.js";
import { grain, lampGlow, linear, oval, path, placement, rivet, rubbedEdge, stroke } from "../../../scenery/kit/material.js";
import { ironWheel, rope, timber } from "../../../scenery/kit/workshop.js";
import { cap, horn, silk, tail, tube } from "./windshop.js";
import { lustReach } from "./anchors.js";

const AUBERGINE=["rgba(93,64,76,.68)","rgba(155,97,97,.73)","#c0847e"];
function spool(ctx,state,texture,crank) {
  timber(ctx,[521,419],[526,273],6.4,texture);
  timber(ctx,[571,418],[569,275],6.1,texture);
  timber(ctx,[518,350],[584,350],7.3,texture);
  const cylinder=new Path2D();
  cylinder.roundRect(527,284,46,45,8);
  path(ctx,cylinder,linear(ctx,[0,284],[0,330],[[0,"#907358"],[.27,"#c6a582"],[.56,"#967553"],[1,"#514032"]]),"#c4a282");
  grain(ctx,cylinder,texture);
  for(const x of [527,570]) {
    oval(ctx,x,306,6.2,24,"#594b3e");
    oval(ctx,x-1,306,3.6,22,"#9d815f");
  }
  const hand=lustReach(state.scene,crank);
  rope(ctx,windingCord(hand),1.55);
  ironWheel(ctx,hand.x-2,hand.y-4,state.progress*10);
  rivet(ctx,hand.x,hand.y,2.8);
}

function cutMark(ctx,x,y) {
  stroke(ctx,[[x-3,y-4],[x,y],[x+3,y-4]],"#6e5142",1.5);
}

export function drum(ctx,state,texture) {
  const [mask,ribbon,register,,crank,release,upper,lower]=state.props;
  const drop=state.complete ? 58 : 0;
  silk(ctx,curtainFace(release,drop),texture,AUBERGINE);
  gauzePurchase(ctx,state,release,drop);
  tube(ctx,[[403,339],[411,278],[441,276],[upper.x,upper.y]],6);
  tube(ctx,[[401,339],[421,339],[lower.x,lower.y]],6);
  tube(ctx,[[upper.x-10,upper.y+8],[451,232],[422,233],[415,245],[416,274]],3.7);
  horn(ctx,upper.x,upper.y,-.24,.89);
  horn(ctx,lower.x,lower.y,.03,.85);
  listeners(ctx,state,mask,upper,lower);
  tail(ctx,state,upper);
  placement(ctx,mask,()=>cap(ctx,state,mask,texture));
  strip(ctx,state,texture);
  guideNames(ctx,false);
  spool(ctx,state,texture,crank);
  lookingGlass(ctx,state,texture,strip);
  windingGear(ctx,state);
  if(ribbon.state!==2) placement(ctx,ribbon,()=>foldedScore(ctx,state,ribbon,texture));
  stroke(ctx,[[600,354],[699,354]],"#795f47",1.1);
  cutMark(ctx,register.x,353);
  stroke(ctx,[[register.x-5,register.y+8],[register.x+5,register.y+6]],rubbedEdge(state,register),2.5);
  gauzeKeeper(ctx,state,release);
  if(release.interactive) lampGlow(ctx,release.x,release.y,23,.3);
}
