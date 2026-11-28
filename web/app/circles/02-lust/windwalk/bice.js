import { cast, drawPuppet } from "../../../cast/company/puppet.js";
import { oval, rivet, stroke } from "../../../scenery/kit/material.js";
import { rope } from "../../../scenery/kit/workshop.js";
import { redWhipping } from "./whipping.js";

const between=(a,b,t)=>a+(b-a)*t;
const bound=t=>Math.min(1,Math.max(0,t));
const worldHand=(pose,arm)=>[pose.x+(arm[0]+pose.lean)*pose.size,pose.y+(arm[1]+pose.dip)*pose.size];

export function biceHands(room,bice){
  const w=room.windwalk;
  const eased=1/(1+24*w.tension);
  const proof=room.props[1];
  const held=proof.state===2;
  const working=w.tryLift>0 || w.branch===2;
  const pose=cast(bice.x,bice.y,.71,1);
  pose.dip=3*w.tryLift+1.8*(1-eased);
  pose.lean=-(1-eased)*2+3*w.tryLift;
  pose.hand=[13+4*eased,-49+14*w.tryLift+3*eased];
  pose.far=[5,-36];
  pose.head=working?-.09:.1;
  if(!working)pose.far=held?[5,-42]:spotting(room,proof);
  if(w.witness===3 && !w.branch && w.tension>.065 && !working){pose.far=[-28,-48];pose.head=-.18;}
  if(w.branch===2)pose.far=[12,-32];
  return {pose,wrist:worldHand(pose,pose.hand),signal:worldHand(pose,pose.far),eased};
}

function spotting(room,proof){
  const dy=room.props[4].y-proof.y;
  if(proof.interactive)return [23,-51];
  return [12,-48+16*bound(Math.abs(dy)/67)*Math.sign(dy)];
}

function slit(ctx,x,y,width){
  oval(ctx,x,y,3.7,4.8,"#342923");
  stroke(ctx,[[x-2,y+2],[x+width,y+1],[x+width+1,y-2]],"#b98b65",1.3);
}

function runningPart(ctx,{end,wrist,eased,tension,time}){
  const sag=29*eased;
  const shoulder=[190,292],cheek=[249,300];
  const loose=[between(shoulder[0],end[0],.5),between(shoulder[1],end[1],.5)+sag];
  rope(ctx,[shoulder,loose,end],2.1);
  rope(ctx,[[122,271],[148,277+sag*.45],shoulder,cheek,[cheek[0]+4,322+sag*.35],wrist],1.6);
  const [x,y]=wrist;
  rope(ctx,[wrist,[x+5.5*eased,y+6],[x+4-8*eased,y+13+sag*.23],[x+1-7*eased,y+17+sag*.22]],1.5);
  const tag=[between(cheek[0]+4,wrist[0],.65),between(322+sag*.35,wrist[1],.65)];
  redWhipping(ctx,...tag,tension,time);
  redWhipping(ctx,151,278+sag*.42,tension,time);
  slit(ctx,...shoulder,2);
  slit(ctx,...cheek,3);
}

export function holdingSheet(ctx,room,bice,splice){
  const {pose,wrist,signal,eased}=biceHands(room,bice);
  const w=room.windwalk;
  const eye=[253,355];
  const end=w.branch===2?eye:[splice.x,splice.y];
  runningPart(ctx,{end,wrist,eased,tension:w.tension,time:room.reducedMotion?0:room.time});
  if(w.branch===2)rope(ctx,[[232,285],eye,[232,366-w.potLift]],2);
  drawPuppet(ctx,"bice",pose);
  const thumb=[wrist[0]+1+3.5*eased,wrist[1]+2.2*eased];
  stroke(ctx,[[wrist[0]-1.4,wrist[1]-1.2],thumb,[thumb[0]+1.7,thumb[1]-.7]],"#e1bd9f",1.2);
  if(!w.branch && room.props[1].interactive && !room.props[1].state && w.tryLift===0){
    stroke(ctx,[signal,[signal[0]+3.3,signal[1]-.5]],"#e0b89b",1.4);
  }
  if(w.branch===2){
    stroke(ctx,[[signal[0]-1,signal[1]+5],[signal[0]+2,signal[1]-6]],"#bb9167",1.5);
    rivet(ctx,signal[0]+2,signal[1]-6,1.2);
  }
}
