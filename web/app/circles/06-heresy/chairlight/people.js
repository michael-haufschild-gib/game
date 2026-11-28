import { limb,oval,stroke } from "../../../cast/company/drawing.js";
import { costume,portrait } from "../../../cast/company/portraits.js";
import { performer } from "../../../engine/performers.js";
import { place,person,polygon } from "../../../cast/upstage-company/hands.js";
import { figure } from "../../../cast/upstage-company/paper.js";

export function knuckles(c,x,y,scale,lit,thumb=0){
  c.save();c.translate(x,y);c.scale(scale,scale);
  const flesh=lit?"#c39b76":"#5f4c43", light=lit?"#f0c894":"#7f6755";
  polygon(c,[[-7,2],[-5,-1],[-2,-4],[3,-5],[6,-3],[6,.4],[3,2],[0,2],[-3,4]],flesh,"#79563f");
  for(let i=0;i<4;i++){
    const dx=-2+i*2.5,dy=-2.7-Math.sin(i*.9)*1.8;
    stroke(c,[[dx,dy],[dx+1.5,dy+.7],[dx+.8,dy+3.1]],light,1.45);
  }
  stroke(c,[[-6,2],[-2,.7+thumb],[1,1+thumb]],light,1.3);c.restore();
}
export function railMan(c,s,time){
  const p=person(671,423,"caulker",1,-1);
  p.lean=2.8;p.nod=-.13+.03*Math.sin(time*1.2);p.dip=2.4;
  place(p,0,[679,403]);place(p,1,[s.handX,s.handY]);
  performer(c,p.x,p.y,1.15,b=>{
    figure(b,p);knuckles(b,s.handX,s.handY,1.03,s.lampClear,.55*Math.sin(time*.86));
  });
}
function leg(c,hip,knee,toe){
  limb(c,hip,knee,4.4,3.1,"#34363d");limb(c,knee,toe,3.1,1.8,"#a49880");
  stroke(c,[[toe[0]-1,toe[1]-1.3],[toe[0]+4.7,toe[1]]],"#352d28",3.1);
}
function poseClerk(c,s){
  const seating=Math.max(0,Math.min(1,(8-Math.abs(s.clerk-s.seatX))/8));
  const dip=seating*(5.5+11*Math.min(1,s.load/6.9));
  const pace=(s.clerk<697&&!seating)?Math.sin((698-s.clerk)*.16):0;
  leg(c,[-4,-34+dip],[6+9*seating+pace*3,-19],[4+9*seating+pace*6,0]);
  leg(c,[3,-34+dip],[5+14*seating-pace*3,-20],[2+19*seating-pace*6,0]);
  c.save();c.translate(0,dip);costume(c,"clerk");portrait(c,"clerk",-.13+seating*.07);
  const hand=[11+seating*7,-33+seating*2];
  limb(c,[1,-49],[10,-37],4.1,2.9,"#393c44");limb(c,[10,-37],hand,3,1.9,"#4f4b49");
  oval(c,...hand,2.4,1.6,"#b49b80");
  stroke(c,[[hand[0]-1.8,hand[1]-2.2],[hand[0]+.3,hand[1]-2.9]],"#c3b299",1.6);
  c.restore();
}
export function bookClerk(c,s){
  performer(c,s.clerk,423,1.2,b=>{
    const turn=Math.max(-1,Math.min(1,1-(s.clerk-s.seatX)/6));
    b.save();b.translate(s.clerk,423);b.scale((turn<0?-1:1)*(.65+.35*Math.abs(turn)),1);
    poseClerk(b,s);b.restore();
  });
}
