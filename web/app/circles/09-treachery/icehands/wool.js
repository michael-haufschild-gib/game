import { oval,stroke,limb } from "../../../cast/company/drawing.js";
import { castSheet,cut,foldFigure } from "../../../cast/shades/paper.js";
import { performer,residentLamps } from "../../../engine/performers.js";
import { polygon } from "../../../cast/upstage-company/hands.js";

const upper=[[6,2,511,716],[538,4,511,713]],digits=[1061,244,572,253];
export function walnut(c,x,y,spin=0){
  c.save();c.translate(x,y);c.rotate(spin);
  oval(c,0,0,4.5,3.5,"#805939");stroke(c,[[-3,.8],[-2,-.7],[0,.1],[1,-1],[3,-1.3]],"#d3a776",1.25);
  stroke(c,[[-2.1,2],[-.7,.5],[1,.5]],"#513d31",.75);c.restore();
}
function boots(c,x,y,s,grey){
  const walking=s.walk>0 && s.walk<1093 && (!grey||s.route===1);
  const phase=x*.165,pace=walking?1:0;
  for(const side of [-1,1]){
    const foot=x+side*(5+pace*5.4*Math.sin(phase));
    const ground=y-pace*4.3*Math.max(0,side*Math.cos(phase));
    const knee=[foot-2,y-15+2*side],hip=[x+side*2,y-29];
    limb(c,hip,knee,5,3.6,grey?"#5e5048":"#4e5354");
    limb(c,knee,[foot,ground-3],3.7,2.7,"#655e52");
    stroke(c,[[foot-2,ground-3],[foot-2,ground-1],[foot+4,ground-.5]],"#38352e",3.3);
    stroke(c,[[foot-3,ground-.2],[foot+5,ground-.1]],"#8e7b64",1.0);
  }
}
function hand(c,art,anchor,tip,curl,grey){
  const dx=tip[0]-anchor[0],dy=tip[1]-anchor[1];
  const along=.58+.24*Math.cos(curl*.36)+.18*Math.cos(curl*.97);
  const across=.24*Math.sin(curl*.36)+.18*Math.sin(curl*.97);
  const length=Math.hypot(dx,dy)/Math.hypot(along,across);
  c.save();c.translate(...anchor);c.rotate(Math.atan2(dy,dx)-Math.atan2(across,along));
  if(grey)c.scale(1,-1);
  for(const [a,b,bend] of [[0,.58,0],[.58,.82,.36],[.82,1,.61]]){
    c.rotate(curl*bend*(grey?-1:1));
    const w=(b-a)*length;
    if(art)cut(c,art,2172,[digits[0]+a*digits[2],digits[1],(b-a)*digits[2],digits[3]],
      [0,-length*.17,w+.15,length*.35]);
    else stroke(c,[[0,-.5],[w,0]],a<.58?"#817568":"#b49c87",a<.58?6:3);
    c.translate(w,0);
  }
  c.restore();
}
function paintHand(c,s,grey,art,body){
  const {x,base,h,bearing,stand}=body;
  const tip=grey?[s.greyPalmX,s.greyPalmY]:[s.bluePalmX,s.bluePalmY];
  const opening=s.transfer<0 && Number(grey)!==s.holder?Math.sin(-s.transfer*Math.PI):0;
  const stayed=grey && s.route===2;
  const curl=stayed?.17+.43*Number(s.rolling===2):.72*(1-stand)+.24-.50*opening;
  hand(c,art,[x-4*bearing,base-h*.48],tip,curl,grey);
  if(grey && s.bruise===2)stroke(c,[[tip[0]-3,tip[1]-1],[tip[0]-.6,tip[1]+1.3],[tip[0]+1.7,tip[1]+1.2]],"#99594f",1.4);
}
function actor(c,s,grey,art){
  const x=grey?s.greyX:s.blueX,y=grey?s.greyY:s.blueY;
  const stayed=grey&&s.route===2;
  const stand=s.turn*(stayed?.46:1);
  const h=50+9*stand,base=y-21+3*(1-stand),bearing=grey?1:-1;
  const tilt=((s.left-s.right)*.085+s.bruise*.5+.13*(grey?s.vr:s.vl))*(1-stand);
  boots(c,x,y,s,grey);
  polygon(c,[[x-7,base-12],[x+7,base-12],[x+10,y-7],[x-11,y-6]],grey?"#6b5d55":"#505963","#817663");
  if(art){
    c.save();c.translate(x+tilt,base);
    foldFigure(c,art,2172,upper[Number(grey)],[h*.68,h],[[0,bearing*(2.1-stand),tilt*.3],[.53,tilt*.4,0],[1,0,0]]);
    c.restore();
  }else{oval(c,x+tilt,base-h+11,7.3,9.4,"#b19b83");}
  paintHand(c,s,grey,art,{x,base,h,bearing,stand});
}
export function castHands(c,s,from,to){
  const art=castSheet("frozen-clasp");
  for(const grey of [true,false]){
    const x=grey?s.greyX:s.blueX,y=grey?s.greyY:s.blueY;
    if(x<from||x>=to)continue;
    performer(c,x,y,1.03,ink=>actor(ink,s,grey,art),residentLamps(c));
  }
}
