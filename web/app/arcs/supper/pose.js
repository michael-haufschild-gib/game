import { floorAt } from "../../cast/ensemble/floor.js";

export function workPose(r,which){
  const at=r.supper.people[which];
  const face=which===0?1:-1;
  const p={x:at.x,y:at.feet,size:which===0?.93:.97,facing:face,stance:0};
  const carrying=r.scene!==17;
  p.dip=carrying&&r.supper.stalled?2.5:0;
  p.lean=carrying?1.4:0;
  p.profile=1;
  p.hand=[(at.handX-at.x)/(face*p.size)-p.lean,(at.handY-at.feet)/p.size-p.dip];
  p.far=[p.hand[0]-4,p.hand[1]+3];
  p.head=carrying?-.08:(r.supper.tasted&(1<<which)?-.17:.19);
  const travel=r.scene===32?r.supper.rescue:r.supper.travel;
  const stride=carrying?Math.sin(travel*53)*3:0;
  p.soles=[-6+stride,5-stride].map((dx)=>{
    const wx=r.origin+p.x+face*dx*p.size;
    const foot=floorAt(r.terrain,wx);
    return [dx,(foot-at.feet)/p.size-.8];
  });
  return p;
}
