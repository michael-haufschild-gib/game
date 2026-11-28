import { clamp,fade } from "./cues.js";
import { person,at,place,hand,polygon } from "./hands.js";
import { figure } from "./paper.js";
import { stroke } from "../company/drawing.js";

// The ash-board workshop stages this boy on his trestle in front of the
// stage, so the outcrop behind keeps only its plank.
export const boyAtTrestle=room=>Boolean(room.ashboard);

export function stockingPose(room,cue) {
  const near=fade(room.progress ?? 0,.45,1);
  const roll=Math.min(.6,Math.abs(room.shadowX ?? 0));
  const safe=near*(1-fade(roll,.12,.45));
  const strain=(1-safe)*(cue.reduced?.8:Math.max(0,Math.sin(cue.time*1.74))**6);
  const peel=cue.mechanical;
  const boy=person(0,0,"boy",.9);
  const dryHeight=6+11*(1-safe)+2*strain;
  boy.feet=[[-4,0],[8+5*safe,-dryHeight]];
  boy.stockings=["#837566","#e0d4b9"];
  boy.lean=-2+4*safe;boy.dip=2+8*peel;boy.nod=.35;boy.tilt=.04*peel;
  const heel=at(boy,boy.feet[1]);
  const caught=clamp(safe+peel);
  const pinch=[heel[0]-1-11*caught,heel[1]-5+11*caught];
  place(boy,1,pinch);boy.hands[0]=[-13-6*strain,-25-11*strain];
  return {boy,heel,safe,peel};
}

export function dryStocking(ctx,cue,room) {
  const p=stockingPose(room,cue);
  polygon(ctx,[[-35,4],[-18,-1],[-2,-.2],[7,2],[12,6],[17,10],[-37,9]],"#574840","#927c66");
  polygon(ctx,[[6,-4],[24,-6],[33,-5],[30,-2],[7,-1]],"#6e5947","#a78d72");
  if(boyAtTrestle(room))return;
  figure(ctx,p.boy);
  const [x,y]=hand(p.boy);
  if(p.peel>.05)stroke(ctx,[[x-1,y],[x+1,y+2],[x-2+p.peel,y+3+4*p.peel]],"#938678",1.8);
}
