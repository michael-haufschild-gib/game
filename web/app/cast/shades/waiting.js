import { cut,envelope,foldFigure } from "./paper.js";
import { reach } from "./sleeve.js";

const sheetWidth=1774;
const body=[15,0,437,887],coat=[930,274,395,544],chair=[1382,291,381,585];
const lift=[[0,0],[2,0],[4.6,1],[10,1],[13.5,0],[22,0]];
const listen=[[0,0],[.28,.04],[.68,1],[1.7,1],[2.9,0]];
const chairX=40;

export function laundress(room) {
  const t=room.reducedMotion?0:room.time??0,settled=Boolean(room.lowerRowNamed);
  const strike=room.houseCall?.afterStrike??-1;
  const startle=room.reducedMotion?0:envelope(strike,listen);
  const liftCoat=settled?0:envelope((t+4.8)%22,lift);
  const hem=[chairX-17, -27-18*liftCoat+3*startle];
  const shoulder=[-5.5+5.1*liftCoat-3.0*startle,-61.6+2.2*liftCoat-2.7*startle];
  const wrist=settled?[chairX-10,-39.6]:[hem[0]+2.2-5.8*startle,hem[1]-20.4-3.2*startle];
  const head=4.7*liftCoat-6.5*startle;
  const breath=room.reducedMotion?0:.72*Math.sin(t*1.61+.7);
  return {hem,wrist,shoulder,settled,startle,lift:liftCoat,ribs:[
    [0,head,1.5+liftCoat*2.3-3.0*startle],[.20,head*.83,breath+.8*liftCoat-1.7*startle],
    [.38,2.4*liftCoat-1.5*startle,1.15*liftCoat+breath],[.65,.9*liftCoat,.52*liftCoat],
    [.89,.18*liftCoat,.1*liftCoat],[1,0,0],
  ]};
}

function garment(ctx,art,p) {
  const size=.084;
  ctx.save();ctx.translate(...p.hem);
  ctx.rotate(-.05-.09*p.lift+.05*p.startle);
  cut(ctx,art,sheetWidth,coat,[0,-37.1,395*size,544*size]);
  ctx.restore();
}

export function waitByChair(ctx,art,room){
  if(!art)return;
  const p=laundress(room);
  cut(ctx,art,sheetWidth,chair,[chairX-15,-46.8,30.5,46.8]);
  foldFigure(ctx,art,sheetWidth,body,[40,81.4],p.ribs);
  if(p.settled){garment(ctx,art,p);reach(ctx,art,p);return;}
  reach(ctx,art,p);garment(ctx,art,p);
}
