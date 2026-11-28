import { rainWindows } from "./survey.js";

// Integrate the open sky over the surveyed pane. Its centroid and second
// moments set the position and size of the area light used for the soft shadow.
function windowLamp({clip,box}){
  let area=0,mx=0,my=0,xx=0,yy=0;
  let prev=clip.at(-1);
  for(const [x,y] of clip){
    const [a,b]=prev,cross=a*y-x*b;
    area+=cross;mx+=(a+x)*cross;my+=(b+y)*cross;
    xx+=(a*a+a*x+x*x)*cross;yy+=(b*b+b*y+y*y)*cross;
    prev=[x,y];
  }
  const x=mx/(3*area),y=my/(3*area);
  const wide=Math.sqrt(3*Math.max(0,xx/(6*area)-x*x)),high=Math.sqrt(3*Math.max(0,yy/(6*area)-y*y));
  return {lamp:[x,y,165,.225*Math.abs(area)/(2*box[2]*box[3])],
    shape:[wide,high,-.24,.19],flame:.035,heat:0};
}
const panes=rainWindows.map(windowLamp);
export function overcast(room){return room.rainBank?panes:[];}
