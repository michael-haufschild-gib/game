import { basinLine,vessel } from "../../../effects/water/vessel.js";

export const mouthHalf=18;
export const floorOfCup=404;
export const returnY=410;
const pan=[351,703];

export function meltwaterCradles(q){
  const outlet=q.x(2);
  return [7,8].map((id,slot)=>{
    const x=q.x(id),left=x-mouthHalf,right=x+mouthHalf;
    const middle=(Math.max(left,outlet-mouthHalf)+Math.min(right,outlet+mouthHalf))/2;
    const inlet=Math.max(0,Math.min(1,(middle-left)/(2*mouthHalf)));
    return vessel(slot,left,right,q.y(id),floorOfCup,{inlet,rate:q.m(9+slot),jets:[[.88,-q.m(11+slot)]]});
  });
}

export function meltwaterSource(r){
  const head=r.props?.[2];
  if(r.scene!==59||!head||r.complete||!(r.flow>0))return null;
  return {id:"59/spreader",kind:"rain",x:r.origin+head.x-mouthHalf,y:head.y+5,
    width:mouthHalf*2,rate:38*r.flow,vertical:true};
}

export function cupLine(c,field){
  return basinLine(c.x-mouthHalf,c.x+mouthHalf,c.y,field);
}

function waterEdges(edges,r,c,i){
  const field=r.basins?.[i],points=cupLine(c,field);
  const kind=field?.depth>.01?"vessel":"pot";
  const data={wetLeft:r.origin+c.x-mouthHalf,wetWidth:mouthHalf*2,basin:field?.key};
  for(let n=1;n<points.length;n++){
    const [x,y]=points[n-1],[to,end]=points[n];
    edges.add("59/cup/"+i+"/"+n,[r.origin+x,y],[r.origin+to,end],kind,data);
  }
}
export function meltwaterEdges(edges,r){
  if(r.scene!==59||!r.props?.[8])return;
  for(const [i,c] of r.props.slice(7,9).entries())waterEdges(edges,r,c,i);
  edges.add("59/return",[r.origin+pan[0],returnY],[r.origin+pan[1],returnY],"pot");
}
