import { loadPropPicture } from "../../web/app/scenery/plates/prop-picture.js";
import { reservoir } from "../../web/app/circles/07-violence/apparatus/cistern.js";
import { glassPipe } from "../../web/app/circles/07-violence/apparatus/sill-current.js";
import { engraving } from "../../web/app/scenery/kit/material.js";
import { sheet } from "./stage-probe.mjs";
import { count } from "./shades-probe.mjs";

function draw(room){
  const c=sheet().getContext("2d"),wood=engraving(c);
  reservoir(c,[470,331,38,82],room,0,wood,room.props[6]);
  reservoir(c,[595,331,76,82],room,1,wood,room.props[7]);
  const tube=new Path2D();tube.rect(495,398,125,14);
  glassPipe(c,tube,room.sillWater.received);
  return c.getImageData(0,0,960,540).data;
}
export async function inTheChambers(moving,apart){
  await Promise.all(["sill-wide","sill-narrow","sill-pipe","sill-float"].map(loadPropPicture));
  const run=draw(moving),separate=draw(apart);
  const still=draw({...moving,basins:moving.basins.map(b=>({...b,height:b.height.map(()=>0)}))});
  const clear=draw({...moving,basins:moving.basins.map(b=>({...b,depth:0}))});
  const [a,b]=moving.sillWater.levels.map(Math.ceil);
  const lower=(x,w,top)=>[x,top+2,w,Math.max(1,395-top-2)];
  return {west:count(run,still,lower(475,28,a),1),east:count(run,still,lower(604,56,b),1),
    submerged:count(run,clear,[476,a+1,26,Math.max(2,394-a)],3),
    air:count(run,still,[474,332,29,Math.max(1,Math.min(15,a-334))],0),
    valve:count(run,separate,[549,402,18,6],1),collar:count(run,separate,[523,400,15,12],0)};
}
