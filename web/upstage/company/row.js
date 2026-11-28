import { fade,mix } from "./cues.js";
import { person,place,hand,landing,post,polygon,brim,tread } from "./hands.js";
import { figure } from "./paper.js";
import { stroke } from "../../company/drawing.js";

export function rowPose(cue) {
  const arrive=fade(cue.mechanical,0,.62),sit=fade(cue.mechanical,.60,1);
  const woman=person(mix(-29,-15,arrive),0,"widow",.91);
  tread(woman,-29,arrive,()=>0);
  woman.dip=sit*12;woman.lean=5-3*sit;woman.nod=.17;
  const coat=[mix(-9,1,sit),mix(-33,-22,sit)];
  place(woman,0,[coat[0]-1,coat[1]+1]);
  const pulse=(cue.time%16)/16;
  const brush=(fade(pulse,.15,.26)-fade(pulse,.28,.42))*(1-sit)*Number(!cue.reduced);
  place(woman,1,[coat[0]+brush*3,coat[1]+brush*8]);
  const man=person(mix(42,31,arrive),0,"uncle",.97,-1);
  tread(man,42,arrive,()=>0);
  man.dip=11*sit;man.nod=.22*sit;man.lean=2.5*sit;
  const hears=fade(cue.beat,2,3)*(1-fade(cue.beat,3,4));
  const fiddle=cue.choices[2]===1, sound=cue.reduced?1:.62+.38*Math.sin(cue.time*(fiddle?2.2:1.8));
  const work=hears*sound;
  man.hands[1]=fiddle?[8+15*work,-24-17*hears]:[8+5*work,-24-18*hears];
  man.hands[0]=[5+8*hears,-17-18*hears];
  const atHand=hand(man);
  const hat=[mix(atHand[0],man.x-5,sit),mix(atHand[1],-14,sit)];
  return {woman,man,coat,hat,fiddle,hears,putAway:fade(cue.beat,3,4)};
}

export function lowerRow(ctx,cue) {
  const p=rowPose(cue);
  stroke(ctx,[[49,3],[119,29],[141,29]],"#786554",3.3);
  post(ctx,-50,0,30);post(ctx,111,0,33);
  landing(ctx,-55,143,0,4);
  post(ctx,-32,-15,15);post(ctx,48,-15,15);
  landing(ctx,-34,50,-15,3.8);
  stroke(ctx,[[-31,-28],[49,-28]],"#816947",2.7);
  const [x,y]=p.coat;
  polygon(ctx,[[x-3,y-2],[x+5,y],[x+9,y+13],[x+6,-10],[x-4,-12],[x-6,y+5]],"#634c3e","#b19978");
  stroke(ctx,[[x+1,y+1],[x-1,-12]],"#977958",.9);
  figure(ctx,p.woman);figure(ctx,p.man);
  const h=hand(p.man),f=hand(p.man,0);
  if(p.fiddle && p.hears>0)stroke(ctx,[[h[0]-5,h[1]-2],[h[0]+9,h[1]+10]],"#c2a175",1.1);
  else stroke(ctx,[[f[0],f[1]],[p.man.x-13,-.5]],"#8d7350",1.4);
  brim(ctx,...p.hat,-.07);
  if (p.fiddle && p.putAway>0) {
    const [hx,hy]=p.hat;
    stroke(ctx,[[hx-7,hy-1],[hx+11,hy-3-p.putAway*3]],"#b89e78",1.25);
  }
}
