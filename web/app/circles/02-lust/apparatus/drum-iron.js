import { oval,rivet,stroke } from "../../../scenery/kit/material.js";
import { ironWheel,rope } from "../../../scenery/kit/workshop.js";
import { lustReach } from "./anchors.js";
import { beltRuns } from "./drum-drive.js";

function leather(c,points,front){
  stroke(c,points,"#352820",front?5.3:4.6);
  stroke(c,points,front?"#c3a177":"#907256",front?3.3:2.8);
  stroke(c,points,"#5c4536",.8);
}
export function windingGear(c,r){
  const belt=r.props[3],left=r.props[8],right=r.props[9];
  const forward=Boolean(r.seatShadowX),turn=r.progress*2*Math.PI;
  ironWheel(c,527,302,turn);
  ironWheel(c,left.x,left.y,forward?0:-turn);
  ironWheel(c,right.x,right.y,forward?turn:0);
  const [back,front]=beltRuns(belt,forward);
  leather(c,back,false);
  leather(c,front,true);
  rivet(c,belt.x,belt.y,2.6);
}
function pullEye(c,x,y,width){
  const eye=[[x,y-14],[x-width,y-7],[x-width,y+2],[x,y+5],[x+width,y+2],[x+width,y-7],[x,y-14]];
  stroke(c,eye,"#49362a",4.1);
  stroke(c,eye,"#dac5a0",2.1);
}
export function gauzePurchase(c,state,prop,drop){
  const {x,y}=lustReach(state.scene,prop);
  const top=prop.y-19;
  rope(c,[[prop.x,prop.y+drop],[prop.x,top],[x,top],[x,y-14]],1.5);
  ironWheel(c,(prop.x+x)/2,top+3.8,.38+drop/10);
}
export function gauzeKeeper(c,state,prop){
  const {x,y}=lustReach(state.scene,prop);
  const free=prop.interactive||state.complete;
  const anchor=[x+19,y-11],end=free?[x+24,y-25]:[x-3,y+1];
  // This cheek is fastened to the upright. Its hooked nose passes through
  // the flax eye under load, leaving a clear finger space when it lifts.
  stroke(c,[[x+20,y+12],[x+20,y-26]],"#6b503c",7);
  stroke(c,[[x+18,y+12],[x+18,y-26]],"#b09166",1.35);
  pullEye(c,x,y,free?8.2:2.8);
  const bend=free?[x+15,y-27]:[x+6,y-3];
  stroke(c,[anchor,bend,end,[end[0]+1,end[1]+3]],"#40372b",5);
  stroke(c,[anchor,bend,end],"#bc9e74",2.2);
  oval(c,anchor[0],anchor[1],3.8,3.4,"#514837");rivet(c,...anchor,2.6);
}
