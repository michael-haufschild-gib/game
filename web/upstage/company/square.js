import { oval,stroke } from "../../company/drawing.js";
import { fade, mix } from "./cues.js";
import { person,place,hand,polygon,sheet,cup,at,tread } from "./hands.js";
import { figure } from "./paper.js";

function corners(x,y,curl) {
  return [[x-12,y+1],[x+11,y-1-curl],[x+13,y+5],[x-9,y+7]];
}

export function streetPose(cue) {
  const fetch=fade(cue.beat,0,.31),lift=fade(cue.beat,.31,.53);
  const carry=fade(cue.beat,.53,.91),land=fade(cue.beat,.88,1);
  const weighted=fade(cue.beat,1,2),shoe=fade(cue.beat,2,3);
  const boy=person(mix(-41,-8,carry),0,"runner",.78);
  tread(boy,-41,carry,()=>0);
  boy.dip=13*(fetch-lift)+3*land;
  const x=mix(-32,3,carry),y=mix(0,-17,lift)+16*land;
  const page=corners(x,y,3*(1-weighted));
  const grip=[page[0][0]+1,page[0][1]];
  const held=fade(cue.beat,.1,.32)*(1-fade(cue.beat,1.03,1.3));
  const empty=hand(boy);
  place(boy,1,[mix(empty[0],grip[0],held),mix(empty[1],grip[1],held)]);
  boy.feet[1]=[mix(boy.feet[1][0],-1,shoe),boy.feet[1][1]-2*Math.sin(Math.PI*shoe)];
  boy.nod=.2-.36*fade(cue.beat,3,4);
  const seller=person(30,0,"stall",.94,-1);
  seller.dip=8*weighted; seller.nod=.22-.23*fade(cue.beat,3,4);
  const vessel=[mix(20,6,weighted),mix(-19,1,weighted)];
  const released=fade(cue.beat,2,2.45);
  place(seller,1,[vessel[0]+released*13,vessel[1]-2-released*12]);
  const fetchBell=fade(cue.beat,1.63,2),carryBell=fade(cue.beat,2,2.78);
  const releaseBell=fade(cue.beat,2.8,3.12);
  const bell=[mix(46,37,carryBell),mix(-16,1,carryBell)-2*Math.sin(Math.PI*carryBell)];
  const second=corners(mix(81,35,weighted),1,5*(1-carryBell));
  const free=hand(seller,0);
  place(seller,0,[mix(free[0],bell[0],fetchBell)-8*releaseBell,
    mix(free[1],bell[1]-5,fetchBell)-12*releaseBell]);
  return {boy,seller,vessel,page,second,bell,weighted,shoe,grip,held,
    stamp:at(boy,boy.feet[1]),carryBell};
}

function cart(ctx) {
  oval(ctx,62,-5,8.3,8.3,"#534b40");
  oval(ctx,62,-5,5.8,5.8,"#b09b7f");
  for(let i=0;i<4;i++){
    const a=i*Math.PI/4,dx=5.8*Math.cos(a),dy=5.8*Math.sin(a);
    stroke(ctx,[[62-dx,-5-dy],[62+dx,-5+dy]],"#5d5142",1.3);
  }
  polygon(ctx,[[42,-20],[79,-21],[76,-12],[47,-11]],"#856747","#b99b70");
  for(const [x,y] of [[46,-20],[54,-20],[62,-21],[69,-20],[58,-24]])oval(ctx,x,y,3.8,3.3,"#9b7651");
}

export function publicPages(ctx,cue) {
  const p=streetPose(cue);
  cart(ctx);
  sheet(ctx,p.page,true);
  if(cue.beat>1) {
    ctx.save();ctx.globalAlpha*=fade(cue.beat,1,1.28);sheet(ctx,p.second,true);ctx.restore();
  }
  figure(ctx,p.boy);figure(ctx,p.seller);cup(ctx,...p.vessel);
  const [x,y]=p.bell;
  polygon(ctx,[[x-4,y],[x-2,y-3],[x-1.4,y-5],[x+1,y-5],[x+2,y-2],[x+3.6,y]],
    "#867447","#b5a16c");
}
