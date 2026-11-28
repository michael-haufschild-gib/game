import { basinLine } from "../../../effects/water/vessel.js";
import { bottomMarks } from "./state.js";
import { waterJar } from "../apparatus/outlines.js";

export const jarLeft=391,jarRight=488,jarBottom=394;
export const inletX=405,outletX=392;
export const inJar=x=>(x-jarLeft)/(jarRight-jarLeft);
export const jarLine=(level,field)=>basinLine(jarLeft,jarRight,level,field);

export function surfaceAt(line,x){
  const t=Math.max(0,Math.min(1,(x-line[0][0])/(line.at(-1)[0]-line[0][0])))*(line.length-1);
  const i=Math.min(line.length-2,Math.floor(t));
  return line[i][1]+(t-i)*(line[i+1][1]-line[i][1]);
}

const index=1.333;
function distances(x,y,e,b){
  return [Math.hypot(x-e.x,y-e.y),Math.hypot(x-b[0],y-b[1])];
}
function derivative(x,y,m,e,b){
  const [dry,wet]=distances(x,y,e,b);
  return (x-e.x+m*(y-e.y))/dry+index*(x-b[0]+m*(y-b[1]))/Math.max(.000001,wet);
}
function crossing(a,z,e,b){
  const m=(z[1]-a[1])/(z[0]-a[0]);
  if(derivative(...a,m,e,b)>=0)return a;
  if(derivative(...z,m,e,b)<=0)return z;
  let lo=a[0],hi=z[0];
  for(let k=0;k<13;k++){
    const x=(lo+hi)*.5,y=a[1]+(x-a[0])*m;
    if(derivative(x,y,m,e,b)<0)lo=x;else hi=x;
  }
  return [(lo+hi)*.5,a[1]+((lo+hi)*.5-a[0])*m];
}
function bentImage(line,eye,bed){
  let best=Infinity,ray;
  for(let i=1;i<line.length;i++){
    const [x,y]=crossing(line[i-1],line[i],eye,bed);
    const [dry,wet]=distances(x,y,eye,bed),path=dry+index*wet;
    if(path>=best)continue;
    best=path;
    ray={x,surfaceY:y,inkX:x+(x-eye.x)*wet/(index*dry),y:y+(y-eye.y)*wet/(index*dry)};
  }
  return ray;
}
export function seenFromHood(s,line){
  if(!s.waterfolio)return [];
  const eye=s.props[2],native=s.waterfolio.image,mean=s.props[6].y;
  const still=line.every(p=>p[1]===mean);
  return bottomMarks.map((bed,i)=>{
    if(surfaceAt(line,bed[0])>=bed[1])return {x:bed[0],surfaceY:bed[1],inkX:bed[0],y:bed[1]};
    const ray=still?{...native[i],surfaceY:mean,inkX:bed[0]}:bentImage(line,eye,bed);
    // At the cut edge the open surface ends. A ray needing water outside
    // the jar cannot form a letter through this hood.
    return ray.x>jarLeft && ray.x<jarRight && waterJar.distance([ray.x,ray.surfaceY])===0?ray:null;
  });
}
