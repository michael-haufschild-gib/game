import { oval,stroke } from "../../../cast/company/drawing.js";
import { cast,drawPuppet } from "../../../cast/company/puppet.js";
import { bowl,fever } from "./ceramic.js";
import { piece } from "./stock.js";

function hands(p,near,far){
  const hand=([x,y])=>[(x-p.x)/(p.facing*p.size)-p.lean,(y-p.y)/p.size-p.dip];
  p.hand=hand(near);p.far=hand(far);
}
export function tableHands(ctx,s,room){
  const t=room.reducedMotion?0:room.time,serve=s.place===1 && s.fed;
  const reach=serve?Math.sin(s.bite*Math.PI):0;
  const ada=cast(784,405,.80,1),neri=cast(838,399,.75,-1),girl=cast(853,395,.57,-1);
  ada.lean=reach*2;ada.head=-.12+reach*.24;
  hands(ada,[800+reach*13,367-reach*7],[795,373]);
  drawPuppet(ctx,"ada",ada);
  stroke(ctx,[[800+reach*13,367-reach*7],[807+reach*9,372-reach*9]],"#a58a5b",2);
  oval(ctx,808+reach*9,372-reach*9,4,1.7,"#bca581");
  const dish=room.props.find(p=>p.kind===1800);
  const lip=serve && dish?[dish.x+6,dish.y-1]:[831,366+Math.sin(t*.55)];
  hands(neri,lip,[826,371]);neri.head=.12-reach*.27;
  drawPuppet(ctx,"neri",neri);
  hands(girl,[841-reach*9,370-reach*10],[846,375]);
  girl.head=.13-reach*.32;drawPuppet(ctx,"girl",girl);
}
function forearm(ctx,shoulder,elbow,hand){
  stroke(ctx,[shoulder,elbow],"#a9977b",5.8);
  stroke(ctx,[elbow,hand],"#9d7560",4.2);
  stroke(ctx,[[elbow[0]-2,elbow[1]-1],[elbow[0]+2,elbow[1]+1]],"#8d4c3b",2);
  oval(ctx,...hand,3.3,1.9,"#c29778");
}
export function washer(ctx,s,t){
  const wave=Math.max(0,Math.sin(t*.83))**3;
  const x=20,y=491,lean=s.proof?1:wave;
  stroke(ctx,[[6,472],[4,491]],"#514333",4);stroke(ctx,[[22,470],[25,491]],"#514333",4);
  stroke(ctx,[[4,470],[24,470]],"#98764d",4);
  stroke(ctx,[[x-3,y-18],[x+6,y-10],[x+9,y-1]],"#413d3a",5);
  if(!piece(ctx,"washer-apron",x-8+lean,y-46,22,38)){
    stroke(ctx,[[x+lean,y-42],[x+5,y-29],[x-1,y-14]],"#95815f",13);
  }
  piece(ctx,"washer-head",x-4+lean*2,y-60,13,17);
  const palm=s.ending===1?[37,450]:[37+wave*4,462-wave*2];
  forearm(ctx,[x+6+lean,y-41],[x+14,458],palm);
  if(s.ending===1)bowl(ctx,39,450,false,true,17);
  else fever(ctx,palm[0]+2,palm[1]);
}
export function onlookers(ctx,s,t){
  const low=s.sight===2?.94:s.sight===1?.25:0;
  const x=193,desk=cast(x,435,.76,-1);
  desk.dip=low*10;desk.lean=2+low*3;desk.head=.08+low*.45;
  const chalk=[182+5*s.dinner,402+low*7];
  hands(desk,chalk,[180,409]);drawPuppet(ctx,"clerk",desk);
  stroke(ctx,[chalk,[chalk[0]-3,chalk[1]+2]],"#d9cdb2",1.5);
  const diner=cast(216,480,.65,-1),sip=s.dinner;
  hands(diner,[202+6*sip,449-13*sip],[204,456+Math.sin(t*.75)]);
  diner.head=.05+sip*.22;
  drawPuppet(ctx,"carter",diner);
  stroke(ctx,[[202,454],[207,455],[210,452]],"#ad8654",3.4);
}
