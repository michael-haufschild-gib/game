import { castSheet,cut } from "../../../cast/shades/paper.js";

const body=[53,0,544,1023],sleeve=[651,408,229,505],hand=[905,503,293,499],mug=[1247,846,227,167];
const origin=[395,832],size=.264,shoulder=[340,252],foot=[258,1009];
const point=(p,at,move)=>[at[0]+size*(p[0]-foot[0])+move,at[1]+size*(p[1]-foot[1])];

function joint(a,b){
  const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.max(.001,Math.hypot(dx,dy));
  const u=Math.max(-52,Math.min(52,(52**2-62**2+d*d)/(2*d)));
  const v=Math.sqrt(Math.max(0,52**2-u*u));
  return [a[0]+(u*dx+v*dy)/d,a[1]+(u*dy-v*dx)/d];
}
function limb(ctx,art,rect,[pivot,end],from,to){
  const dx=to[0]-from[0],dy=to[1]-from[1],ex=end[0]-pivot[0],ey=end[1]-pivot[1];
  const scale=Math.hypot(dx,dy)/Math.hypot(ex,ey);
  ctx.save();ctx.translate(...from);ctx.rotate(Math.atan2(dy,dx)-Math.atan2(ey,ex));ctx.scale(scale,scale);
  cut(ctx,art,1536,rect,[rect[0]-pivot[0],rect[1]-pivot[1],rect[2],rect[3]]);ctx.restore();
}
function cup(ctx,art,x,y,tilt,level){
  ctx.save();ctx.translate(x,y);ctx.rotate(tilt);
  cut(ctx,art,1536,mug,[-11,-2.3,27,20]);
  if(level>.04){
    ctx.fillStyle="rgba(113,143,145,"+(.36+.45*level)+")";
    ctx.beginPath();ctx.ellipse(-1,1.4-level,8.1*level,1.2,0,0,2*Math.PI);ctx.fill();
  }
  ctx.restore();
}
function bodyPaper(ctx,art,lean){
  // She keeps her clogs planted while her shoulder follows the weight of the
  // earthenware. A shear from the soles leaves the original clog shape intact.
  ctx.save();ctx.translate(...origin);ctx.transform(size,0,-lean/(foot[1]-shoulder[1]),size,0,0);
  cut(ctx,art,1536,body,[body[0]-foot[0],body[1]-foot[1],body[2],body[3]]);
  ctx.restore();
}
export function fruitSeller(ctx,yard){
  const art=castSheet("the-fruit-seller");
  if(!art)return;
  const wrist=yard.slice(4,6),reach=Math.max(0,(397-wrist[0])/85),lean=-8*reach;
  const top=point(shoulder,origin,lean),elbow=joint(top,wrist);
  bodyPaper(ctx,art,lean);
  for(let i=0;i<2;i++)cup(ctx,art,...yard.slice(6+3*i,9+3*i),yard[2+i]);
  limb(ctx,art,sleeve,[[776,465],[751,867]],top,elbow);
  limb(ctx,art,hand,[[1119,559],[951,950]],elbow,wrist);
}
