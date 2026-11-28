import { collectWicks,finishWicks } from "../../web/app/engine/wicks.js";
import { lightKerb } from "../../web/app/circles/10-square/morning/footboard.js";
import { sheet } from "./stage-probe.mjs";

function register(state,center){
  const c=sheet().getContext("2d");
  for(const room of state.locations){
    const base=center-480;
    collectWicks(c,room,base);
    c.save();c.translate(room.origin-base,0);
    lightKerb(c,{...state,...room});
    c.restore();finishWicks(c);
  }
  return state.locations.flatMap(r=>r.practicals.map(p=>[r.origin+p[0]-center,p[1],...p.slice(2)]));
}

export async function morningLight(stage,state,center){
  const lamps=register(state,center);
  const lit=await stage.paint(state,center);
  for(const r of state.locations)r.practicals=[];
  const bare=await stage.paint(state,center);
  let gained=0;
  for(let y=351;y<395;y++)for(let x=429;x<552;x++){
    const pixel=4*(960*y+x);
    gained+=lit[pixel]-bare[pixel];
  }
  return {lamps,gained:gained/(44*123)};
}
