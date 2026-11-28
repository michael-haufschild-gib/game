import { timber } from "../../../scenery/kit/workshop.js";
import { oval,stroke } from "../../../cast/company/drawing.js";
import { rawToWorldY } from "../../../scenery/plates/registration.js";
import { crust } from "./feast-ink.js";
import { hatchBoy,porcelain } from "./lower-cutouts.js";
import { ladleHands,rainHands } from "./lower-blocking.js";
const top=rawToWorldY(14,479,277),sill=rawToWorldY(14,479,337);
function thumb(c,p){
  oval(c,...p.far,2,1.25,"#b49470");
  if(p.spoon===undefined||p.spoon<.08)oval(c,...p.hand,2.4,1.38,"#c7a47b");
}
function chip(c,x,y,loose){
  c.beginPath();c.moveTo(x-2.1,y+.4);c.lineTo(x-.8,y-2.3);
  c.lineTo(x+2.6,y-1.1);c.lineTo(x+1.1,y+2.2);c.closePath();
  c.fillStyle=loose?"#c0ac86":"#494435";c.fill();
}
export function behindFeast(c,s,texture){
  const p=rainHands(s);
  c.save();c.beginPath();c.rect(419,top,160,sill-top);c.clip();
  timber(c,[448,340.3],[501,340.3],4.9,texture);
  timber(c,[498,340.5],[567,344.6],4.4,texture);
  if(p.departed){c.restore();return;}
  hatchBoy(c,p);porcelain(c,p);
  const pocket=[p.x+3,p.feet-26*p.scale];
  stroke(c,[[pocket[0]+5,pocket[1]-1],[pocket[0]+2,pocket[1]-7]],"#b19872",1.6);
  thumb(c,p);
  if(p.flake>0)chip(c,p.hand[0]-1,p.hand[1]-.7,true);
  c.restore();
}
export function feastTear(c,s){
  const p=rainHands(s);
  const bite=crust(s);
  if(p.flake>.025||p.departed)chip(c,...bite,false);
  if(!p.departed&&p.flake<.28&&Math.abs(p.hand[0]-450)<5){
    stroke(c,[[p.hand[0]+5,top+3],p.hand,[p.hand[0]-2,p.hand[1]+.4]],"#c2a17e",2.6);
  }
}
function gallery(c){
  stroke(c,[[680,351],[733,350],[775,351],[825,351]],"#4f4032",6.4);
  stroke(c,[[678,350],[732,349],[773,350],[828,350]],"#a18a68",1.8);
  for(const x of [680,766,821])stroke(c,[[x,352],[x+4,370],[x+19,353]],"#655645",3);
  stroke(c,[[746,335],[770,333],[810,333]],"#7e6c53",3.3);
  for(const x of [750,806])stroke(c,[[x,334],[x,348]],"#72614b",2.8);
  stroke(c,[[803,333],[804,326],[808,325]],"#a38a65",1.5);
  stroke(c,[[810,336],[825,335]],"#aa9070",2.7);
  for(const x of [812,823])stroke(c,[[x,337],[x+1,349]],"#79674f",1.9);
}
function cradle(c){
  stroke(c,[[672,319],[678,329],[684,333],[708,333],[718,328],[722,319]],"#4d4335",3.5);
  stroke(c,[[672,318],[679,327],[685,331],[708,331],[717,326],[721,318]],"#9c8668",1.1);
}
function spare(c,p){
  const t=p.spoon,holder=p.spoonRest,pocket=[p.x+7,p.feet-30*p.scale];
  const x=pocket[0]+(holder[0]-pocket[0])*t,y=pocket[1]+(holder[1]-pocket[1])*t;
  const dx=3+5*t,dy=-5+6*t;
  stroke(c,[[x-dx,y-dy],[x+dx,y+dy]],"#a58b63",1.35);
  oval(c,x-dx,y-dy,2.9,1.5,"#8e785c");
  if(t>.08)oval(c,...p.hand,2,1.35,"#c7a47b");
}
export function lowerService(c,s){
  const p=ladleHands(s);gallery(c);hatchBoy(c,p);cradle(c);
  porcelain(c,p,s.basins?.find(b=>b?.label===4));thumb(c,p);spare(c,p);
}
