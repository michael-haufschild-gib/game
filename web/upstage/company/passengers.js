import { fade,mix } from "./cues.js";
import { person,place,at,hand,landing,post,polygon,tread } from "./hands.js";
import { figure } from "./paper.js";
import { stroke } from "../../company/drawing.js";

export function passagePose(cue) {
  const slip=fade(cue.beat,2,3);
  const first=person(mix(-4,-53,slip),mix(0,9,slip),"passenger",.94,-1);
  const swing=4*Math.sin(Math.PI*slip);
  tread(first,-4,slip,x=>x<-18?9:0);first.lean=2-5*slip;
  first.nod=.18+.22*slip;
  first.hands[1]=[12+2.4*swing,-37+7*slip];
  const second=person(37,0,"subscriber",1,-1);
  second.feet[1]=[13+3*slip,-8-3*slip];
  second.nod=.23;second.hands[1]=[5,-29];
  const shoe=at(second,second.feet[1]);
  const boy=person(5,0,"polish",.7);
  boy.dip=13;boy.lean=5;boy.nod=.17;
  const rub=cue.reduced?.7:(Math.sin(cue.time*2.3)*.5+.5);
  const cloth=[shoe[0]+mix(-3,1,rub),shoe[1]-1.8];
  place(boy,1,cloth);
  return {slip,first,second,boy,shoe,cloth};
}

export function payingPassage(ctx,cue) {
  const p=passagePose(cue);
  polygon(ctx,[[-107,61],[-107,53],[-100,53],[-100,44],[-93,44],[-93,35],[-86,35],
    [-86,24],[-80,24],[-80,9],[-68,9],[-68,55]],"#6a6053","#9c8973");
  post(ctx,-82,8,31);post(ctx,-28,8,23);
  landing(ctx,-87,-18,9,7);
  polygon(ctx,[[-19,0],[55,-.7],[51,4],[-14,4.5]],"#8c7446","#bea477");
  stroke(ctx,[[-18,.5],[-23,-76],[-19,-107]],"#726551",1.4);
  stroke(ctx,[[53,.3],[60,-73],[63,-101]],"#786650",1.25);
  polygon(ctx,[[23,-8],[29,-8],[30,-1],[20,-1]],"#66533f","#9b8062");
  figure(ctx,p.first);figure(ctx,p.second);figure(ctx,p.boy);
  const [x,y]=hand(p.boy);
  polygon(ctx,[[x-3,y],[x+3,y-1],[x+4,y+2],[x+1,y+6],[x-.5,y+2]],"#bba687","#846e58");
}
