import { oval,stroke } from "../../../cast/company/drawing.js";
import { wick } from "../../../engine/wicks.js";
import { fingers,host,signatories } from "./people.js";
import { pull,original } from "./impression.js";
import { piece,sheet,square,timber,tooth } from "./material.js";
import { paintWire } from "./clotheswire.js";

function gutterLight(ctx,x,y) {
  stroke(ctx,[[x-4,y+3],[x+3,y+2],[x+4,y+7],[x-4,y+7]],"#826044",1.5);
  oval(ctx,x,y+.7,1.2,2.6,"#e8ba77");wick(ctx,x,y,99,.68,.43);
}
function upper(ctx,r,p) {
  const s=r.backcourt;
  stroke(ctx,[[846,356],[850,333],[878,330]],"#67553c",3);
  for(const x of [881,949])stroke(ctx,[[x,341],[x,268]],"#6a5744",2.2);
  stroke(ctx,[[876,270],[914,273],[954,269]],"#b39f7a",1.35);
  signatories(ctx,r,p);gutterLight(ctx,919,302);
  original(ctx,s);fingers(ctx,s,p.get(2400));
  const tool=p.get(2400);if(s.signed!==3)square(ctx,tool.x,tool.y);
  for(const x of [883,948])tooth(ctx,x,278);
}
function bath(ctx,p) {
  const at=p.get(2404);
  if(!piece(ctx,"bath",at.x-15,at.y-7,30,14)){
    oval(ctx,at.x,at.y+2,14,5,"#776f5e");oval(ctx,at.x,at.y,12,3,"#514d41");
  }
  const ear=p.get(2403);
  if(!piece(ctx,"sponge",ear.x-6,ear.y-4,12,8)){
    oval(ctx,ear.x,ear.y,5.2,3.4,"#b28e52");oval(ctx,ear.x-2.2,ear.y-.3,1.3,.55,"#725c40");
  }
}
function pad(ctx,s,p) {
  const heel=p.get(2406),strap=p.get(2407);
  const dx=11*(s.heel-.68);
  stroke(ctx,[[195,357],[195,386]],"#312c28",3.4);
  stroke(ctx,[[195,377],[198,376.6]],"#b96847",1.4);
  stroke(ctx,[[heel.x,heel.y],[228,361]],"#88715a",2.6);
  oval(ctx,heel.x,heel.y,3.6,3.2,"#b69762");
  sheet(ctx,214,346,34,13);
  for(const [i,wet] of s.wet.entries()){
    ctx.fillStyle="rgba(84,77,60,"+(.46*wet)+")";ctx.fillRect(214.5+i*2.7,347,2.9,11);
  }
  stroke(ctx,[[218+dx,348],[226+dx,352],[235+dx,356]],"#b34634",.95);
  stroke(ctx,[[235,356],[242,359]],"#884e37",1.05);
  if(!piece(ctx,"roller",225,351,38,14))stroke(ctx,[[226,357],[258,357]],"#574b40",7.1);
  stroke(ctx,[[244,361],[strap.x,strap.y]],"#806947",1.7);
  stroke(ctx,[[strap.x-5,strap.y+1],[strap.x+5,strap.y]],"#ae9067",3);
  deliveryRack(ctx,s);
}
function deliveryRack(ctx,s) {
  for(const x of [211,238]){
    stroke(ctx,[[242,355],[x+3,335],[x,327],[x-3,327]],"#6b5944",1.8);
    stroke(ctx,[[x-4,329],[x+4,328]],"#b19770",1.4);
  }
  if(s.feed<=0 || s.trial===3)return;
  const span=7+29*s.feed;
  pull(ctx,s,{x:240-15*s.feed-span*.5,y:346-31*s.feed,w:span,h:14});
}
function receivers(ctx,p){
  const window=p.get(2409),line=p.get(2410);
  if(!piece(ctx,"window",window.x-21,window.y-28,42,34)){
    ctx.fillStyle="#42392d";ctx.fillRect(window.x-15,window.y-22,30,24);
  }
  if(!piece(ctx,"line",line.x-14,line.y-9,26,13))stroke(ctx,[[line.x-12,line.y],[line.x+13,line.y-2]],"#9a8769",1.7);
}
function court(ctx,r,p) {
  const s=r.backcourt;
  signatories(ctx,r,p);
  timber(ctx,159,305,390,417);receivers(ctx,p);bath(ctx,p);
  pad(ctx,s,p);
  const proof=p.get(2408);
  if(proof.visible)pull(ctx,s,{x:proof.x-18,y:proof.y-7,w:36,h:14});
}
function returned(ctx,r,p){
  const s=r.backcourt;
  if(!s.destination)return;
  const point=p.get(r.scene===55?2412:2413);
  if(r.scene===55){
    timber(ctx,point.x-19,point.x+16,point.y+8,413);
    return;
  }
  const role=s.destination===1?"ottavia":"leone";
  host(ctx,r,role,point.x-17,1,[point.x,point.y]);
  if(s.destination===1){if(s.clip?.delivered)pull(ctx,s,{x:point.x-9,y:point.y-7,w:24,h:13});square(ctx,point.x-15,point.y+9);}
  else {
    sheet(ctx,point.x-3,point.y-6,8,14);
    stroke(ctx,[[point.x-18,point.y-3],[point.x,point.y-5],[point.x+18,point.y-7]],"#89775a",1);
    if(s.clip?.delivered)pull(ctx,s,{x:point.x+13,y:point.y-8,w:24,h:12},false);
  }
}
export function paintBackCourt(ctx,r) {
  if(!r.backcourt)return;
  const p=new Map(r.props.filter(o=>o.kind>=2400 && o.kind<2500).map(o=>[o.kind,o]));
  if(r.scene===52)upper(ctx,r,p);
  else if(r.scene===53)court(ctx,r,p);
  else if(r.scene!==54)returned(ctx,r,p);
  paintWire(ctx,r);
}
