import { floorAt } from "../ensemble/floor.js";
import { carried, worker } from "../ensemble/cast.js";
import { drawPuppet } from "./puppet.js";
import { coin, cup, spoon, stool, ticket, towel } from "./stage-props.js";
import { oval, smooth } from "./drawing.js";

function rest(ctx,s,x,size,back=false){
  stool(ctx,x,floorAt(s.terrain,s.origin+x),size,back);
}
export function usher(ctx,s){
  const answer=s.scene===0?smooth((s.progress-.22)/.52):s.settled;
  const troupe=s.drama.ensemble;
  if(answer>.96)troupe.stop(s.scene+"/usher");
  else troupe.move(s.scene+"/usher");
  const landing=s.scene===0;
  const p=worker(s,"usher",landing?853:730,.88,landing?-1:1);
  rest(ctx,s,landing?872:783,.86,true);
  p.hand=[p.hand[0]*(1-answer)+2*answer,p.hand[1]*(1-answer)-52*answer];
  p.head-=.3*answer;
  drawPuppet(ctx,"usher",p);carried(ctx,p,ticket);
}
export function kitchen(ctx,s){
  if(s.scene===19 && s.scullery)return;
  const p=worker(s,"ada",735,.91);
  rest(ctx,s,782,.9);
  drawPuppet(ctx,"ada",p);carried(ctx,p,cup);
  if(s.station<3)return;
  const n=worker(s,"neri",831,.91,-1);
  n.hand[1]-=s.settled*6;
  drawPuppet(ctx,"neri",n);carried(ctx,n,spoon);
}
export function carter(ctx,s){
  const p=worker(s,"carter",767,.92,-1);
  const table=727;
  rest(ctx,s,table,.9);
  drawPuppet(ctx,"carter",p);
  if(s.settled<.7)carried(ctx,p,coin);
  else oval(ctx,table,floorAt(s.terrain,s.origin+table)-22,2.4,1,"#c1a27b");
}
export function deposition(ctx,s){
  if(s.hearing?.ownsAda)return;
  if(s.scene===32 && s.supper?.served)return;
  const p=worker(s,"ada",743,.93);
  p.head+=s.settled*.13;
  drawPuppet(ctx,"ada",p);carried(ctx,p,towel);
}
