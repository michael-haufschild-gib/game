import { oval, rivet, stroke } from "../../../scenery/kit/material.js";
import { timber } from "../../../scenery/kit/workshop.js";

function folded(ctx,x,y,wide) {
  stroke(ctx,[[x-8,y+4],[x+9,y-6]],"#493b35",3.8);
  stroke(ctx,[[x-8,y+3],[x+9,y-7]],"#bc9761",1.7);
  stroke(ctx,[[x-8,y+3],[x+9,y+(wide?3:-4)]],"#d4b275",1.5);
  rivet(ctx,x-7,y+2,1.8);
}

export function wornFan(ctx,s) {
  if (!s.sightFan || s.sightFan[0] < 0 || s.sightFan[2] === 1 || s.sightFan[2] === 3) return;
  if (s.circle < 5 || s.circle > 7 || !s.showMara) return;
  folded(ctx,s.actorX-9*(s.facing??1),s.floorY-48,s.sightFan[1]>=0);
}

function datum(ctx,x,y,desk) {
  const ink="#d0b58b";
  if (desk) {
    stroke(ctx,[[x-5,y+2],[x-4,y-2],[x-2,y-3],[x+2,y-3],[x+5,y+2],[x-5,y+2]],ink,1);
    stroke(ctx,[[x,y-3],[x+7,y-11],[x+4,y-5]],ink,1);
  } else {
    stroke(ctx,[[x-4,y-8],[x-3,y-1],[x+4,y-1],[x+3,y+4]],ink,1.3);
    stroke(ctx,[[x-3,y-1],[x-4,y+4]],ink,1.2);
  }
}

function notch(ctx,p,sign,painted) {
  const x=p.x,y=p.y;
  if (painted) {
    if (sign<0) {
      stroke(ctx,[[x-4,y+6],[x,y],[x+4,y-5]],"#564e43",2.3);
      stroke(ctx,[[x+1,y-7],[x+6,y-3]],"#b5a589",2.4);
    } else {
      stroke(ctx,[[x-4,y+5],[x-4,y-2],[x-6,y-5],[x-5,y-7],[x-1,y-3],[x,y-10],[x+3,y-9],[x+4,y-1]],"#645a54",2.7);
    }
    return;
  }
  stroke(ctx,[[x-5*sign,y+4],[x-2*sign,y-2],[x+2*sign,y+1],[x+5*sign,y-3]],"#e0c69f",2);
  stroke(ctx,[[x-1*sign,y],[x-5*sign,y-5],[x-6*sign,y-7]],"#a27968",1);
}

export function sightRule(ctx,s,start,t) {
  const [blade,mark,paint,pivot]=s.props.slice(start,start+4);
  if (!pivot) return;
  const sign=Math.sign(blade.x-pivot.x);
  const x=pivot.x,y=pivot.y;
  timber(ctx,[x-16,y+39],[x+2,y-2],5,t);timber(ctx,[x+30*sign,y+37],[x+4*sign,y],4,t);
  ctx.save();ctx.fillStyle="#534a40";
  ctx.beginPath();ctx.moveTo(x,y);ctx.arc(x,y,97,sign>0?-1.14:Math.PI+.12,sign>0?-.12:Math.PI+1.14);ctx.closePath();ctx.fill();
  ctx.strokeStyle="#b8a389";ctx.lineWidth=1;ctx.stroke();ctx.restore();
  notch(ctx,paint,sign,true);
  ctx.save();ctx.globalAlpha*=mark.state===2?1:.24;notch(ctx,mark,sign,false);ctx.restore();
  stroke(ctx,[[x,y],[blade.x,blade.y]],"#342f2b",4.5);
  stroke(ctx,[[x,y-1],[blade.x,blade.y-1]],"#bd9a66",2);
  oval(ctx,blade.x,blade.y,4,3,"#c0a379");rivet(ctx,x,y,4.3);
  datum(ctx,x-sign*4,y+13,sign<0);
  folded(ctx,x+sign*20,y+9,s.sightFan?.[1]>=0);
}

function section(ctx,x,y) {
  ctx.fillStyle="#867862";ctx.fillRect(x-9,y-89,138,98);
  stroke(ctx,[[x-9,y-89],[x+129,y-89],[x+129,y+9],[x-9,y+9],[x-9,y-89]],"#b69f79",1.7);
  const walls=[[0,0,0,36],[0,36,33,36],[33,36,33,57],[33,57,65,57],[65,57,65,63],
    [65,63,79,63],[79,63,79,29],[79,29,103,29],[103,29,103,18],[103,18,120,18],[120,18,120,0]];
  for(const [x1,y1,x2,y2] of walls)stroke(ctx,[[x+x1,y-y1],[x+x2,y-y2]],"#514e48",1.4);
  stroke(ctx,[[x+40,y-34],[x+55,y-34],[x+55,y-42]],"#55504a",1.3);
  stroke(ctx,[[x+47,y-35],[x+48,y-39],[x+51,y-39]],"#635246",1.4);
  stroke(ctx,[[x+46,y-78],[x+61,y-78],[x+61,y-68],[x+46,y-68],[x+46,y-78]],"#62584e",1.1);
  for(let i=0;i<3;i++)stroke(ctx,[[x+16+i*5,y-8-i*4],[x+20+i*5,y-8-i*4]],"#625947",1);
  stroke(ctx,[[x+69,y-63],[x+69,y-54],[x+72,y-50]],"#725746",1.2);
}

function copyRay(ctx, x, y, slope, sign) {
  if (slope < 0) return;
  const dx=Math.min(120,84/slope);
  stroke(ctx,[[x,y],[x+sign*dx,y-dx*slope]],"#493d39",2.1);
  stroke(ctx,[[x,y-1],[x+sign*dx,y-dx*slope-1]],"#d6bf8c",.9);
}

export function surveyTable(ctx,s,t) {
  const [pin,seal,tape]=s.props.slice(14,17);
  if(!tape)return;
  const x=pin.x-70,y=pin.y+55;
  timber(ctx,[x-1,y+42],[x+9,y-2],5,t);timber(ctx,[x+121,y+39],[x+110,y-4],5,t);
  section(ctx,x,y);
  const [a,b]=s.sightFan??[-1,-1];
  copyRay(ctx,x,y,a,1);copyRay(ctx,x+120,y,b,-1);rivet(ctx,x,y,2.8);rivet(ctx,x+120,y,2.8);
  datum(ctx,x+4,y-9,false);datum(ctx,x+114,y-9,true);
  notch(ctx,pin,1,false);
  oval(ctx,seal.x,seal.y+1,9,4.7,"#745347");
  stroke(ctx,[[seal.x,seal.y-1],[seal.x-1,seal.y-10]],"#b0a287",3.8);
  stroke(ctx,[[tape.x-8,tape.y+2],[tape.x-3,tape.y-2],[tape.x+4,tape.y+2],[tape.x+8,tape.y-4]],"#be8e74",2.6);
}
