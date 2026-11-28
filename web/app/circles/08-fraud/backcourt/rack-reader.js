import { floorAt } from "../../../cast/ensemble/floor.js";
import { wrist } from "../../../cast/ensemble/movement.js";
import { tread } from "../../../cast/upstage-company/hands.js";
import { sheet } from "./material.js";
import { stroke } from "../../../cast/company/drawing.js";

const scene=55,origin=scene*960,mark=851,edge=[863,379];
const profile={scene,origin,cast:{child:859,silvio:920}};
const step=(a,b,d)=>a+Math.sign(b-a)*Math.min(d,Math.abs(b-a));
export class RackReader {
  constructor(){this.reset();}
  reset(){this.x=null;this.placed=false;this.lift=0;}
  advance(j,dt,arrived,compared) {
    if(!arrived || j.scene!==scene){this.reset();return;}
    if(this.x===null && compared)return;
    const area={...profile,terrain:j.trail.terrain(scene)};
    const regular=j.drama.ensemble.body(area,"child",859,.8,1);
    this.x??=regular.x;
    if(j.drama.exchange?.mark?.role==="child")return;
    this.walk(dt,compared,regular.x);
  }
  // The girl steps to the rack's mark to read, lifts her own copy once Mara
  // compares the sheets, then returns to her usual place in the company.
  walk(dt,compared,home) {
    this.lift=step(this.lift,compared?1:0,dt*1.65);
    const target=this.lift===1?home:mark;
    this.facing=Math.sign(target-this.x)||1;
    this.x=step(this.x,target,dt*48);
    this.placed=this.x===mark;
    if(this.lift===1 && Math.abs(this.x-home)<.05)this.x=null;
  }
  pose(area,p) {
    if(this.x===null || !p || area.scene!==scene)return p;
    const x=this.x,y=floorAt(area.terrain,origin+x),facing=this.placed?1:this.facing||1;
    const reading={...p,x,y,facing,profile:1,lean:1.1,dip:1.6,head:.21,feet:[[-7,0],[6,0]]};
    tread(reading,mark,this.placed?1:.5,wx=>floorAt(area.terrain,origin+wx));
    reading.soles=reading.feet;
    const close=Math.max(0,1-Math.abs(mark-x)/21);
    const at=[edge[0]-3,edge[1]-1-16*this.lift];
    const dx=(at[0]-x)/(p.size*facing)-reading.lean,dy=(at[1]-y)/p.size-reading.dip;
    reading.far=[p.far[0]+(dx-p.far[0])*close,p.far[1]+(dy-p.far[1])*close];
    reading.hand=[p.hand[0]+(-15-p.hand[0])*close,p.hand[1]+(-57-p.hand[1])*close];
    reading.head-=close*.18*this.lift;
    reading.firstCopy=true;
    return reading;
  }
}

export function firstCopy(ctx,body) {
  if(!body?.firstCopy)return;
  const at=wrist(body,true);
  sheet(ctx,at.x-9,at.y,17,9,"#c3ae89");
  stroke(ctx,[[at.x-6,at.y+3],[at.x+4,at.y+4]],"#856e57",.8);
  stroke(ctx,[[at.x-1,at.y+.3],[at.x,at.y+2],[at.x+1,at.y+.4]],"#786640",.8);
}
