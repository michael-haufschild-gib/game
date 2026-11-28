import { cast,drawPuppet } from "../../../cast/company/puppet.js";
import { oval,stroke } from "../../../cast/company/drawing.js";
import { rivet } from "../../../scenery/kit/material.js";
import { tailLine } from "./surfaces.js";
import { onMark } from "./company.js";

import { holdingSheet } from "./bice.js";
import { redWhipping } from "./whipping.js";

const ink="#ac8e70";
const propsOf=s=>s.props.filter(p=>p.kind>=1600&&p.kind<=1605&&p.visible);
const plate=(c,x,y)=>{oval(c,x,y,9,3,"#796446");oval(c,x,y-2,8,2.4,"#bba67d");};
function egg(c,x,y){oval(c,x,y,2.5,3.1,"#ddc9a0");oval(c,x-1,y-1,1,1.2,"#f4dfb6");}
function pail(c,x,y,full=true){
  stroke(c,[[x-7,y],[x-5,y+12],[x+5,y+12],[x+8,y],[x-7,y]],"#65564b",2);
  c.fillStyle=full?"#514f59":"#4a3f37";c.fillRect(x-5,y+1,10,9);
  stroke(c,[[x-7,y+2],[x-6,y-7],[x-1,y-10],[x+6,y-6],[x+7,y+2]],"#ae9274",1.2);
  if(full){
    oval(c,x,y,6.4,1.8,"#80919b");
    stroke(c,[[x-3,y],[x-2,y+3],[x-3,y+6]],"#93a3a5",1.6);
  }
}
function rope(ctx,points,width=1.7){stroke(ctx,points,"#47382f",width+1.2);stroke(ctx,points,ink,width);}
export function fittings(ctx,s){
  for(const p of propsOf(s)){
    const shape=tailLine(p,s.scene);
    if(shape.length)rope(ctx,shape,2);
    if(p.kind===1600)redWhipping(ctx,p.x,p.y-8,s.windwalk.tension,s.reducedMotion?0:s.time);
    if(p.kind===1603){
      for(let j=2;j>=0;j--)stroke(ctx,[[p.x-6,p.y+2+j],[p.x-3,p.y-4+j],[p.x+5,p.y-3+j],[p.x+6,p.y+1+j],[p.x,p.y+4+j],[p.x-6,p.y+2+j]],ink,1.1);
    }else {
      oval(ctx,p.x,p.y,p.kind===1605?7:3,2.6,"#c9ad82");
    }
  }
}
export function eastern(ctx,s){
  const w=s.windwalk;
  const y=393-w.potLift-(w.branch===2?19:0);
  rope(ctx,[[232,y-8],[232,285],[282,285],[282,306]]);
  rivet(ctx,232,285,4);rivet(ctx,282,285,3);
  stroke(ctx,[[229,395],[229,278],[285,278],[288,419]],"#58473b",4.2);
  rope(ctx,[[151,289],[148,265],[180,261],[181,292]],1.5);
  pail(ctx,232,y);
  const bice=w.company[2];
  const splice=s.props.find(p=>p.kind===1603);
  if(splice && onMark(s.scene,bice,2))holdingSheet(ctx,s,bice,splice);
  stroke(ctx,[[249,371],[255,383],[265,378]],"#75828a",2.3);
  if(!w.branch){
    plate(ctx,176,339);
  }
}
const roles=["tenor","lover","bice"];
const heights=[1.11,1.02,.71];
const carriesEgg=(scene,i,x)=>scene===10&&i===0&&Math.abs(x-841)<3;
const eatingAtTable=(s,x)=>s.scene===13&&s.windwalk.served&&x>151&&x<185;
function workerPose(s,a,i){
  const working=(i===0&&s.scene===10&&Math.abs(a.x-841)<3)||(i===1&&s.scene===11&&Math.abs(a.x-173)<3);
  const facing=working?(i?-1:1):a.facing;
  const pp=cast(a.x,a.y,heights[i],facing);
  const stride=Math.sin((s.origin+a.x)*.106)*Math.min(1,Math.abs(a.vx)/90);
  pp.soles=[[-5+8*stride,Math.min(0,-4*stride)],[5-8*stride,Math.min(0,4*stride)]];
  pp.lean=2.4*a.brace*facing;
  pp.hand=working?[9,-44]:[7-8*stride,-32];
  pp.far=[6+8*stride,-36];
  return pp;
}
function traveller(ctx,s,a,i){
  if(a.x<0||a.x>=960||onMark(s.scene,a,i))return;
  const pp=workerPose(s,a,i);
  const eating=eatingAtTable(s,a.x);
  if(eating){pp.dip=6;pp.hand=[9,-35];pp.head=.18;pp.facing=i===1?-1:1;}
  if(a.mode===5||a.mode===6){
    pp.hand=[(a.anchorX-a.x)*pp.facing/pp.size,(a.anchorY-a.y)/pp.size];
  }
  drawPuppet(ctx,roles[i],pp);
  if(carriesEgg(s.scene,i,a.x)||eating)egg(ctx,a.x+pp.hand[0]*pp.size*pp.facing,a.y+(pp.hand[1]+pp.dip)*pp.size);
}
export function travellers(ctx,s){
  for(const [i,body] of s.windwalk.company.entries())traveller(ctx,s,body,i);
}
function cable(ctx){
  for(const [x,end] of [[27,76],[148,263]]){
    stroke(ctx,[[x,463],[x,423],[end,423],[end,466]],"#5b483b",3.7);
    stroke(ctx,[[x,423],[end,422]],"#ba9470",1.3);
  }
  rope(ctx,[[34,318],[104,322],[189,318],[247,315],[247,354],[173,354]],1.4);
  for(const x of [34,189,247])rivet(ctx,x,317,4);
  stroke(ctx,[[43,422],[45,419],[51,419],[54,421],[51,422],[43,422]],"#bfb396",1.1);
}
export function lastReturn(ctx,s){
  const {branch,stroke:haul,served,aboard}=s.windwalk;
  if(!branch)return;
  cable(ctx);
  const x=61+95*haul;
  rope(ctx,[[x-11,320],[x-11,423],[x+11,423],[x+11,320]]);
  stroke(ctx,[[x-12,425],[x+12,425]],"#a7825e",5.6);
  if(branch===1){
    stroke(ctx,[[168,423],[168,409],[179,409],[179,423]],"#937958",2.4);
    plate(ctx,174,407);
    if(served)egg(ctx,173,404);
  }else{
    pail(ctx,served?145:(aboard?x-7:49),411);
    pail(ctx,x+8,408,false);
    if(served)egg(ctx,162,411);
    else if(aboard)egg(ctx,x+8,406);
  }
}
