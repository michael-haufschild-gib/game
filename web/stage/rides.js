import { walkBoards } from "./landings.js";
import { oval, rivet, stroke } from "../rigging/material.js";

function ferryCall(ctx,p,floor) {
  if(!p?.visible)return;
  stroke(ctx,[[p.x-6,floor],[p.x-6,p.y-19],[p.x+1,p.y-20],[p.x,p.y-2]],"#6b5d4b",2.4);
  oval(ctx,p.x,p.y,4.8,2.8,"#c5a779");
  stroke(ctx,[[p.x-12,p.y-5],[p.x-10,p.y-7],[p.x-6,p.y-6]],"#978a70",1.3);
}
function cage(ctx,d,p) {
  const x=d.left+7,y=d.y0;
  const wt=624,top=265,wy=449-y+288;
  stroke(ctx,[[wt,wy],[wt,top],[x+12,top],[x+12,y]],"#8d775e",1.5);
  ctx.fillStyle="#76664f";ctx.fillRect(wt-5,wy-9,10,17);
  stroke(ctx,[[wt-5,wy-4],[wt+5,wy-4]],"#b19a73",1.35);
  if(p?.visible){
    stroke(ctx,[[p.x,top],[p.x,p.y-7]],"#86735f",1.8);
    oval(ctx,p.x,p.y,3.2,6.5,"#ba996f");
  }
}
export function drawRide(ctx,room) {
  const ride=room.ride;
  if(!ride || ride.type===5 || ride.type===7)return;
  if(ride.type===4){walkBoards(ctx,room);return;}
  const d={...ride,left:ride.left-room.origin,right:ride.right-room.origin};
  const hue=d.type===1?"#927760":"#897b65";
  stroke(ctx,[[d.left,d.y0+2],[d.right,d.y1+2]],"#3f3931",4.4);
  stroke(ctx,[[d.left,d.y0],[d.right,d.y1]],hue,2.5);
  for(let x=d.left+7;x<d.right;x+=12){
    const y=d.y0+(d.y1-d.y0)*(x-d.left)/(d.right-d.left);
    rivet(ctx,x,y+1.3,1.1);
  }
  if(d.type===1){ferryCall(ctx,room.props[7],377);ferryCall(ctx,room.props[8],377);}
  if(d.type===2)cage(ctx,d,room.props[6]);
  if(d.type===3)for(const x of [d.left+6,d.right-6]){
    stroke(ctx,[[x,d.y0],[x+(x<d.left+11?18:-18),d.y0-21]],"#8a765e",1.9);
  }
}
