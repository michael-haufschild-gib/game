import { carriage } from "./outlines.js";
import { traversePost } from "../../../scenery/kit/mating.js";
import { grain, path, rivet, stroke } from "../../../scenery/kit/material.js";
import { ironWheel, rope, timber } from "../../../scenery/kit/workshop.js";
import { handle, ironCurtain, mortise, pig, upright, warm } from "./iron.js";
import { oldScene } from "./shadows.js";

const CARRIAGE=new Path2D(carriage.svg);

function hanger(ctx,p,texture) {
  ctx.save();ctx.translate(p.x,p.y);
  path(ctx,CARRIAGE,"#65594b","#b59d7e");grain(ctx,CARRIAGE,texture);
  for(const x of [-13,13]){
    ironWheel(ctx,x,-9,p.x/9);
    stroke(ctx,[[x,-6],[x*.4,5]],"#b09a7e",2.6);
  }
  rivet(ctx,0,4,2.8);ctx.restore();
}

function standingPost(ctx,p,texture) {
  const ends=traversePost(p);
  timber(ctx,...ends,7,texture);
  for(const [x,y] of ends)stroke(ctx,[[x-3,y],[x+2,y+1]],"#c5a789",2.8);
  rivet(ctx,p.x,p.y,2.);
}

export function traverse(ctx,state,texture){
  const [post,weight,bight,car,guide,lock,near,cradle,eye,far,door]=state.props;
  oldScene(ctx,state,547,322,.9,texture);
  upright(ctx,429,true,235,texture);upright(ctx,650,false,235,texture);
  timber(ctx,[428,235],[654,234],8,texture);
  ironCurtain(ctx,state,texture);
  timber(ctx,[504,362],[649,361],5,texture);
  timber(ctx,[588,359],[606,335],4.5,texture);
  rope(ctx,[[449,door.y-11],[449,245],[584,244],[bight.x,bight.y]],1.6);
  if(state.seatShadowX>0)rope(ctx,[[eye.x,eye.y],[car.x,car.y+3]],1.8);
  for(const q of [near,eye,far,cradle])mortise(ctx,q);
  ironWheel(ctx,eye.x,eye.y-8,state.shadowX*.08);
  hanger(ctx,car,texture);
  standingPost(ctx,post,texture);
  pig(ctx,state,weight,texture,.57);
  handle(ctx,state,bight);
  timber(ctx,[670,340],[670,401],6,texture);
  const tip=347+state.targetX*15;
  stroke(ctx,[[guide.x,guide.y],[665,guide.y+3],[635,tip]],"#a99272",3.3);
  handle(ctx,state,guide);warm(ctx,lock);
  rivet(ctx,lock.x,lock.y,3.6);
}
