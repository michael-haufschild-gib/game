import { fade } from "./cues.js";
import { person,hand,landing,post,polygon,brim } from "./hands.js";
import { figure } from "./paper.js";

function breath(time, delay) {
  const p=((time-delay)%5.3+5.3)%5.3;
  return fade(p,.12,1.15)*(1-fade(p,2.15,3.12));
}
export function shorePose(cue) {
  const listens=fade(cue.beat,0,1);
  const singing=fade(cue.beat,1,2)*(1-fade(cue.beat,2,3));
  const voice=(delay)=>singing*(cue.reduced?.8:breath(cue.time,delay));
  const woman=person(-96,.3,"washer",.88),man=person(147,-5,"caulker",.94,-1);
  woman.jaw=cue.throats?.washer??voice(0);man.jaw=cue.throats?.caulker??voice(1.85);
  woman.nod=.2*(1-listens)-.15*woman.jaw; woman.lean=2+.7*woman.jaw;
  man.nod=.19-.17*listens-.12*man.jaw;
  const wring=(cue.reduced?0:Math.sin(cue.time*1.9))*2.8*(1-listens);
  woman.hands=[[-2,-29+wring],[12,-28-wring-5*woman.jaw]];
  man.hands[1]=[9,-25-13*man.jaw]; man.hands[0]=[-5,-29+4*listens];
  return {woman,man,singing};
}

export function riverSong(ctx,cue,room) {
  const {woman,man}=shorePose({...cue,throats:room?.jettySong?.throats});
  for(const [x,y] of [[woman.x,.3],[man.x,-5]]){
    post(ctx,x-16,y,31);post(ctx,x+18,y,23);landing(ctx,x-24,x+25,y,4);
  }
  figure(ctx,woman);figure(ctx,man);
  const [a,b]=hand(woman,0),[c,d]=hand(woman);
  polygon(ctx,[[a,b],[c,d],[c+1,d+10],[c-1,d+14],[c-5,d+12],[a+2,b+4]],
    "#a99487","#c4b2a0");
  brim(ctx,...hand(man),-.28+.31*man.jaw);
}
