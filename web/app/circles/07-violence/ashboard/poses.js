import { mix,smooth } from "../../../cast/company/drawing.js";
import { settledCue } from "../../../cast/upstage-company/cues.js";
import { stockingPose } from "../../../cast/upstage-company/stocking.js";
const lip=44*960+754,workerHome=lip+77;
export const dryCuts=[19,23,27];
export function waitingBoy(s,r){
  const {boy}=stockingPose(r,r.distantCue??settledCue(r));
  const p=base(s.x,s.floor,1.02,1);
  p.feet=boy.feet;p.hands=boy.hands;
  p.lean=boy.lean;p.dip=boy.dip;p.head=boy.nod;p.tilt=boy.tilt;
  return p;
}
const unit=v=>Math.max(0,Math.min(1,v));
function toes(gait,step){
  const phase=gait%1,drift=(phase-.5)*2,swing=Math.max(0,Math.sin(Math.PI*2*phase));
  return [6+drift*7*step,-swing*5*step];
}
function walk(p,x,origin,s){
  const gait=(x-origin)/29,step=unit(s.pace/25);
  const fore=toes(gait,step),aft=toes(gait+.5,step);
  const grade=(s.over-s.under)/16;
  p.feet=[[aft[0]-13,aft[1]],fore].map(([x,y])=>[x,y+x*p.face*grade]);
  p.lean=2+Math.sin(gait*Math.PI*2)*step;
  p.dip=Math.cos(gait*Math.PI*4)*.8*step;
}
function local(p,x,y){return [(x-p.x)/(p.size*p.face),(y-p.y)/p.size];}
function boardHand(p,s,along){
  return local(p,s.beamX+along*Math.cos(s.beamAngle),s.beamY+along*Math.sin(s.beamAngle)-1.7);
}
function base(x,y,size,face){
  return {x,y,size,face,lean:0,dip:0,head:0,tilt:0,feet:[[-7,0],[7,0]],hands:[[-8,-31],[10,-34]],bare:false};
}
export function womanX(s){
  if(s.phase<5)return workerHome;
  if(s.phase===5)return mix(workerHome,s.x+41,smooth(unit((s.motion-.57)/.43)));
  return s.x+41;
}
export function coldFoot(s){
  return [workerHome-12-8*s.foot,431.-30.*s.foot];
}
function offeredFoot(s){
  const near=smooth(unit((s.x-lip-21)/24));
  const cold=coldFoot(s),warm=[lip+58,413+58*Math.tan(s.angle)];
  return [mix(cold[0],warm[0],near),mix(cold[1],warm[1],near)];
}
function stockingStep(s){
  const stride=smooth(unit((s.x-lip)/46)),soaked=s.offer===2;
  const end=soaked?79:48;
  const x=lip+mix(21*s.toe,end,stride);
  const over=smooth(unit((x-lip-71)/8));
  const onOak=413+(x-lip)*Math.tan(s.angle);
  const y=mix(onOak,s.water+2,over)-Math.sin(Math.PI*stride)*8;
  return [x,y];
}
export function stainedStocking(s){
  if(s.offer!==2)return false;
  return s.phase>5||stockingStep(s)[1]>=s.water;
}
function leaveRoom(p,s,take){
  const foot=local(p,...stockingStep(s)),walking=p.feet[1];
  p.feet[1]=[mix(foot[0],walking[0],take),mix(foot[1],walking[1],take)];
}
function offer(p,s){
  const bow=s.offer===2?15:7,f=smooth(unit(s.motion/.40)),take=smooth(unit((s.motion-.62)/.38));
  p.dip=mix(bow*f,4,take);p.lean=mix(7,1,take);p.head=.20*(1-take);
  leaveRoom(p,s,take);
  const foot=offeredFoot(s);
  const reach=local(p,Math.min(foot[0]-2,p.x+25),foot[1]+1);
  const lift=boardHand(p,s,-10);
  p.hands[1]=[mix(reach[0],lift[0],take),mix(reach[1],lift[1],take)];
  p.hands[0]=boardHand(p,s,-17);
}
function shoulder(p,s){
  if(s.phase===2){
    p.dip+=s.duck/p.size;p.lean+=s.duck*.17;p.tilt=s.duck*.005;
    return;
  }
  const dip=s.phase===1?1-s.motion:s.motion;
  if(s.phase===1&&s.motion<.32)p.hands[1][1]-=5*Math.sin(s.motion/.32*Math.PI*2)**2;
  p.dip+=14*dip;p.lean+=5*dip;p.head=.23*dip;
}
export function boyPose(s){
  const size=1.02+unit((s.x-42*960-673)/93)*.11;
  const x=s.phase===8?s.x+18*s.motion:s.x;
  const p=base(x,s.floor,size,1);
  walk(p,s.x,42*960+673,s);
  p.hands=[boardHand(p,s,-13),boardHand(p,s,9)];
  if(s.phase<=3){shoulder(p,s);return p;}
  if(s.phase===4){
    p.dip=11+s.toe*5;p.lean=5+s.toe*2;p.head=.33;
    p.feet[1]=local(p,lip+21*s.toe,mix(s.floor,413+21*Math.tan(s.angle),s.toe));
    p.hands[1]=local(p,lip+16,405+9*s.toe);p.hands[0]=[-5,-30];return p;
  }
  if(s.phase===5)offer(p,s);
  if(s.phase>=7){p.dip=14*smooth(s.phase===8?1:s.motion);p.head=.25;}
  if(s.phase===8){
    const notch=dryCuts[1],heel=s.beamX+notch*Math.cos(s.beamAngle);
    p.feet[1]=local(p,mix(p.x+6,heel,s.motion),mix(p.y,s.beamY+notch*Math.sin(s.beamAngle)-2,s.motion));
  }
  return p;
}
function gathered(p,s,time){
  const shiver=Math.sin(time*14)*.68*s.foot;
  const foot=coldFoot(s);foot[0]+=shiver;
  p.feet[0]=local(p,p.x+6,429.);p.feet[1]=local(p,...foot);
  p.lean=3+s.foot*3;p.dip=25-s.foot*4;p.head=.42;p.tilt=.19;
  p.hands=[local(p,foot[0]+3.6,foot[1]-1.3),local(p,foot[0]-1.8,foot[1]-4.)];
}
function standOnOffer(p,s){
  const land=smooth(unit((s.motion-.50)/.20)),sole=p.feet[1];
  const heel=local(p,...offeredFoot(s));
  p.feet[1]=[mix(heel[0],sole[0],land),mix(heel[1],sole[1],land)];
  if(s.offer===2){
    const room=smooth(unit((s.motion-.16)/.18))*(1-land);
    const second=local(p,lip+68,413+68*Math.tan(s.angle));
    p.feet[0]=[mix(p.feet[0][0],second[0],room),mix(p.feet[0][1],second[1],room)];
  }
  const rise=smooth(unit(s.motion/.59));
  p.dip+=mix(21,2,rise);p.head=.12*(1-rise);
  if(s.motion<.35){
    const foot=offeredFoot(s);
    p.hands=[local(p,foot[0]+3,foot[1]-1),local(p,foot[0]-1,foot[1]-3)];
  }
}
export function workerPose(s,time){
  const x=womanX(s),p=base(x,s.phase<6?423:s.floor,1.22,-1);
  p.bare=true;
  if(s.phase<5){gathered(p,s,time);return p;}
  walk(p,x,workerHome,s);
  p.hands=[boardHand(p,s,22),boardHand(p,s,31)];
  if(s.phase===5)standOnOffer(p,s);
  if(s.phase>=7){p.dip=15*smooth(s.phase===8?1:s.motion);p.head=.22;}
  return p;
}
