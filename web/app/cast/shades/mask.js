import { cut,foldFigure,castSheet } from "./paper.js";
import { stroke } from "../company/drawing.js";
import { clipOpening } from "./gulf.js";
import { rawToWorldY } from "../../scenery/plates/registration.js";

const width=2172,man=[0,0,485,724],woman=[1635,0,537,724],sleeve=[1005,251,616,287];
const face=[530,88,457,575];
const unit=v=>Math.max(0,Math.min(1,v));
function release(room){
  if(room.scene===55)return room.backcourt?.destination ? 1 : Number(room.complete);
  if(room.complete)return 1;
  if(room.seatShadowX===3)return .42+.46*unit(room.feederDepth);
  return room.seatShadowX ? .035 : .11;
}
// Exact critically damped response of the paper face on its linen ties.
// The fitter can lift it quickly; its weight follows the pucker in the sleeve.
export function fittingCycle(){
  const states=new Map();
  return (room,dt)=>{
    if(room.scene!==49 && room.scene!==55)return;
    const target=release(room),prior=states.get(room.scene)??{at:target,speed:0};
    const step=room.reducedMotion?0:Math.min(.12,Math.max(0,dt??0));
    const rate=5.7,lag=prior.at-target,v=prior.speed+rate*lag;
    const decay=Math.exp(-rate*step);
    const at=room.reducedMotion?target:target+(lag+v*step)*decay;
    const speed=room.reducedMotion?0:(prior.speed-rate*v*step)*decay;
    states.set(room.scene,{at,speed});room.fitting={at,target,speed};
  };
}
function fitter(ctx,art,breath,p){
  ctx.save();ctx.translate(37,0);
  foldFigure(ctx,art,width,woman,[42,57],[[0,-2.6*p.target,breath],[.22,-1.8*p.target,breath*.7],
    [.47,-1.3*p.target,0],[1,0,0]]);
  ctx.restore();
  const shoulder=[51.1-1.4*p.target,-23.6],tip=[13+5*p.target,-45-8*p.target+breath];
  const angle=Math.atan2(shoulder[1]-tip[1],shoulder[0]-tip[0]);
  ctx.save();ctx.translate(...tip);ctx.rotate(angle);
  const span=Math.hypot(shoulder[0]-tip[0],shoulder[1]-tip[1]);
  cut(ctx,art,width,sleeve,[-1.7,-span*.156,span+3,span*.35]);ctx.restore();
  return tip;
}
function wearer(ctx,art,p,breath){
  const tip=3.4*p.at,drop=1-p.at;
  foldFigure(ctx,art,width,man,[46,69],[[0,tip,-1.7*drop+breath],[.26,tip*.72,-drop],
    [.52,tip*.28,breath*.35],[.8,0,0],[1,0,0]]);
  // The eyehole on the painted mask sits over his own left pupil.
  return [-6.3+tip,-58.7-1.6*drop+breath];
}
function tie(ctx,eye,pinch,p){
  const maskX=eye[0]+26*p.at,maskY=eye[1]-10*p.at;
  const tilt=-.27*p.at-.033*p.speed;
  const tied=[maskX+7.1*Math.cos(tilt),maskY+7.1*Math.sin(tilt)];
  stroke(ctx,[pinch,[(pinch[0]+tied[0])*.5,(pinch[1]+tied[1])*.5+3+1.8*p.at],tied],"#925939",1.05);
  return [maskX,maskY,tilt];
}
function neighbours(ctx,room,art){
  const t=room.reducedMotion?0:room.time??0,p=room.fitting;
  const breath=.48*Math.sin(t*1.55),eye=wearer(ctx,art,p,breath);
  const pinch=fitter(ctx,art,-breath*.72,p);
  const [x,y,angle]=tie(ctx,eye,pinch,p);
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);
  cut(ctx,art,width,face,[-7.7,-10.9,26.1,32.8]);ctx.restore();
}
export function fitFaces(ctx,room){
  if(!room.fitting)return;
  const art=castSheet("mask-fitter");if(!art)return;
  ctx.save();
  if(room.scene===49){
    const opening=room.recess;if(!opening){ctx.restore();return;}
    clipOpening(ctx,opening);
    const [x,y,w,h]=opening.picture;
    ctx.translate(x+w*.496,y+h*.283);ctx.scale(.82,.82);
  }else{
    ctx.translate(116,rawToWorldY(55,116,244));ctx.scale(.69,.69);
  }
  ctx.beginPath();ctx.rect(-31,-86,92,86);ctx.clip();
  ctx.translate(0,7);neighbours(ctx,room,art);ctx.restore();
}
