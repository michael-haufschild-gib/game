import { castSheet,cut } from "./paper.js";
import { lead,windowGesture,windowX,windowY } from "../../circles/02-lust/wedding-window/gesture.js";
import { sleeve } from "../../circles/02-lust/wedding-window/sleeves.js";
import { breathedGlass,cuffLace } from "../../circles/02-lust/wedding-window/lace.js";

const head=[13,199,370,409],coat=[329,95,571,838];
function woman(ctx,art,s){
  ctx.save();
  ctx.beginPath();ctx.moveTo(-8.1,-28);ctx.lineTo(6,-28);ctx.lineTo(10,3);
  ctx.lineTo(-11,3);ctx.lineTo(-11,-8);ctx.lineTo(-7.5,-12);ctx.closePath();ctx.clip();
  cut(ctx,art,1536,coat,[-10,-29,20,33]);ctx.restore();
  ctx.save();ctx.translate(-.8,-25.6);ctx.rotate(-.12+s.rise*.09-Number(s.recognised)*.17);
  cut(ctx,art,1536,head,[-7.4,-13.8,12,14]);ctx.restore();
  cuffLace(ctx,art,s);sleeve(ctx,art,false,s.pinch);sleeve(ctx,art,true,s.palm);
}
function pane(ctx,art,s){
  // A sliver of the same head and palm returns from the dark pane. Its
  // axis is the lead to her left, where the two hands can almost touch.
  ctx.save();ctx.beginPath();ctx.rect(-29,-45,17,46);ctx.clip();
  ctx.translate(2*lead,0);ctx.scale(-1,1);ctx.globalAlpha*=.32;woman(ctx,art,s);ctx.restore();
}
export function bridalWindow(ctx,room,stock=castSheet){
  if(room.scene!==11)return;
  const near=room.props?.[4];
  if(!near)return;
  const art=stock("the-woman-at-the-window");
  if(!art)return;
  const s=windowGesture(room,near);
  ctx.save();ctx.translate(windowX,windowY);
  ctx.beginPath();ctx.moveTo(-31,-44);ctx.lineTo(14,-44);ctx.lineTo(14,-2.8);ctx.lineTo(-31,5.1);
  ctx.closePath();ctx.clip();pane(ctx,art,s);breathedGlass(ctx,s);
  ctx.beginPath();ctx.rect(lead,-44,28,51);ctx.clip();woman(ctx,art,s);ctx.restore();
}
