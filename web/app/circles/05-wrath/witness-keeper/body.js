import { floorAt } from "../../../cast/ensemble/floor.js";
import { start,quay,smooth } from "./print.js";

const origin=34*960;
const step=(quay-start)/6;
function sole(terrain,x,y,size,half,travel){
  // Backing uphill lets her keep Neri in sight. Each supporting shoe stays
  // on its own plank until the other ankle passes it.
  const cycles=(x-start)/step+half,i=Math.floor(cycles);
  const swing=smooth((cycles-i-.49)/.51);
  const shoe=start+(i-half+.25+swing)*step;
  const up=Math.sin(Math.PI*swing)*4.1*travel;
  return [(x-shoe)/size,(floorAt(terrain,origin+shoe)-y-up)/size-1,.035*up*Math.cos(swing*Math.PI)];
}
function arm(body,p){
  return [(body.x-p.x)/body.profile/body.size-body.lean,(p.y-body.y)/body.size-body.dip];
}
export function atWork(ada,terrain,footprint,hands,travel,waiting){
  const x=footprint,y=floorAt(terrain,origin+x),size=ada.scale;
  const body={x,y,size,facing:-1,profile:.95,lean:1,dip:1,stance:0,head:waiting ? .15 : -.10};
  body.soles=[sole(terrain,x,y,size,.04,travel),sole(terrain,x,y,size,.54,travel)];
  const {near,far}=hands;
  body.hand=arm(body,near);body.far=arm(body,far);
  Object.assign(ada,{body,x,feetY:y,facing:-1,touchX:near.x,reachY:near.y});
}
