import { spout } from "./outlines.js";
import { grain, path, rivet, stroke } from "../../../scenery/kit/material.js";
import { rope, timber } from "../../../scenery/kit/workshop.js";
import { counterline, handle, ironCurtain, shoe, upright, warm } from "./iron.js";
import { reservoir } from "./cistern.js";
import { glassPipe,redStream } from "./sill-current.js";
import { oldScene } from "./shadows.js";

const TAP=new Path2D(spout.svg);
const PIPE=new Path2D("M495 402 504 400 545 401 553 398 559 400 616 399 620 404 616 409 558 408 549 412 501 410Z");

function floats(ctx,state,texture){
  const [first,second,,, , ,a,b]=state.props;
  for(const float of [first,second])shoe(ctx,state,float,texture);
  reservoir(ctx,[470,331,38,82],state,0,texture,a);
  reservoir(ctx,[595,331,76,82],state,1,texture,b);
  path(ctx,PIPE,"#736154","#a48b73");grain(ctx,PIPE,texture);
  glassPipe(ctx,PIPE,state.sillWater.received);
  redStream(ctx,state);
}

export function sill(ctx,state,texture){
  const [,,feed,link,haul,cross,,,curtain]=state.props;
  oldScene(ctx,state,558,330,.91,texture);
  for(const x of [484,640])upright(ctx,x,x<500,229,texture);
  timber(ctx,[482,229],[646,229],9,texture);
  ironCurtain(ctx,state,texture);
  timber(ctx,[341,416],[342,343],5,texture);
  stroke(ctx,[[365,347],[391,350],[419,357],[470,362]],"#645344",5);
  stroke(ctx,[[366,345],[391,348],[420,355],[469,360]],"#9b826a",1.3);
  path(ctx,TAP,"#756454","#a88d70");grain(ctx,TAP,texture);
  stroke(ctx,[[340,344],[343,feed.y]],"#97806b",2.7);
  handle(ctx,state,feed);
  rope(ctx,[[676,haul.y-6],[676,235],[629,232],[629,curtain.y-12]],1.6);
  floats(ctx,state,texture);
  timber(ctx,[552,347],[552,407],3.8,texture);
  handle(ctx,state,link);rivet(ctx,link.x,link.y+2,2.3);
  counterline(ctx,state,haul,[676,235],[curtain.x+35,curtain.y-44]);
  timber(ctx,[568,410],[607,411],6,texture);
  if(cross.interactive)warm(ctx,cross);
}
