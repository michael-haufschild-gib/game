import { castSheet,cut,foldFigure } from "./paper.js";
import { stroke } from "../company/drawing.js";
import { sweptPaper } from "./storm.js";
import { rawToWorldY } from "../../scenery/plates/registration.js";

const width=2172,head=[1043,0,580,724],figure=[72,0,442,724],sleeve=[518,166,536,402];
const earX=724,earY=350;
export function listeningPose(room){
  const local=room.reducedMotion?0:room.time??0,signal=room.feederDepth;
  const falseAir=room.seatShadowX/0.76,heard=Number(room.complete);
  const mouth=(.5+.5*Math.sin(local*4.5+.55*Math.sin(local*2.2)))**2;
  return {lean:-2.2*falseAir-2.5*signal+1.7*heard,
    arm:-.11+.33*falseAir-.19*signal+.68*heard,
    mouth:mouth*(.34+.66*falseAir),breath:room.reducedMotion?0:.40*Math.sin(local*1.1),
    trueVoice:signal};
}
function reply(ctx,art,pose){
  ctx.save();ctx.translate(804,177);ctx.scale(.107,.107);
  cut(ctx,art,width,head,[-290,-724,580,724]);
  ctx.globalAlpha*=pose.mouth;
  // Only the jaw and lower cheek move. The nose and watching eyes stay
  // where they were while the speaking tube sends an entirely other voice.
  ctx.save();ctx.beginPath();ctx.ellipse(-84,-496,44,31,-.14,0,2*Math.PI);ctx.clip();
  cut(ctx,art,width,[1713,261,181,149],[-134,-546,116,96]);
  ctx.restore();ctx.restore();
}
function letter(ctx,art,pose){
  const x=738,foot=422,scale=.111;
  ctx.save();ctx.translate(x,foot);
  const head=pose.lean,breath=pose.breath;
  foldFigure(ctx,art,width,figure,[442*scale,724*scale],
    [[0,head,breath],[.24,head*.92,breath*.7],[.44,head*.46,breath*.25],[.72,0,0],[1,0,0]]);
  // The peach disk on the cutout is the centre of the sleeve cap.
  ctx.translate(1.1+head*.91,-65.1+breath*.68);ctx.rotate(pose.arm);
  cut(ctx,art,width,sleeve,[-37.4,-6.2,39.7,29.8]);
  ctx.restore();
  const tip=[earX+head,earY+breath];
  stroke(ctx,[[708,351],[710,357],[714,359],[tip[0]-2,357],tip],"#5d4b3d",2.5);
  stroke(ctx,[[709,352],[711,356],[715,357]],"#b39577",.8);
}
function bent(ctx,room){
  const art=castSheet("storm-people");if(!art)return;
  const coda=room.scene===13;
  const {image,shape}=sweptPaper(art,coda?3:2);
  const t=room.reducedMotion?0:room.time??0;
  const pressure=coda?1-Math.min(1,room.progress):room.seatShadowX/.76;
  const breath=Math.sin(t*(coda?.96:1.59))*.4;
  const bend=(2.9+breath)*pressure,release=2.7*(1-pressure);
  const x=coda?735:248,y=coda?246:413,h=coda?43:49;
  ctx.save();
  if(coda){
    const sill=rawToWorldY(13,x,237);
    ctx.beginPath();ctx.rect(x-27,sill-66,54,66);ctx.clip();
  }
  ctx.translate(x,rawToWorldY(room.scene,x,y));
  foldFigure(ctx,image,image.width,[0,0,image.width,image.height],[h*shape,h],[
    [0,bend+release,2.4*pressure-release+breath],[.23,bend*.9,1.8*pressure-release],
    [.45,release*.68,breath],[.72,release*.16,0],[1,0,0]]);
  ctx.restore();
}
export function whisperCompany(ctx,room){
  if(room.scene!==9 && room.scene!==13)return;
  bent(ctx,room);
  if(room.scene===13)return;
  const art=castSheet("whisper-company");if(!art)return;
  const pose=listeningPose(room);
  reply(ctx,art,pose);letter(ctx,art,pose);
}
