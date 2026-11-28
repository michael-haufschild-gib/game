import { polygonDistance } from "../../../scenery/kit/shape-distance.js";

const clamp=n=>Math.max(0,Math.min(1,n));
const width=52,depth=24;
const east=674,lip=380;
export const padOutline=[[-7,0],[-5,-4],[0,-5],[5,-4],[8,-1],[6,4],[1,5],[-4,4]];

// u follows the fibres from the pasted west edge to the lifting corner.
// v runs from the back to the front edge of the sloping writing board.
export function folio(state,props){
  const corner=props[2],f=state.forgedInk??{};
  const peel=clamp(f.peel??0);
  return {corner,peel,tent:clamp(f.tent??0),wet:clamp(f.wet??0),
    seam:1-clamp(peel/.78),away:clamp((peel-.78)/.22)};
}
function flatPoint(u,v){
  return [east-width*(1-u)-1.4*(1-v),lip-depth*(1-v)-1.1*Math.sin(Math.PI*u)];
}
export function masterPoint(sheet,u,v){
  const p=flatPoint(u,v);
  if(sheet.tent<=0)return p;
  const t=u*u*u*(.24+.76*v)*sheet.tent;
  return [p[0]-4*t,p[1]-10*t];
}
export function coverPoint(sheet,u,v){
  const {corner,seam,peel,away}=sheet,p=masterPoint(sheet,u,v);
  if(peel===0){
    const end=masterPoint(sheet,1,1),k=u*u*u*(.24+.76*v);
    return [p[0]+(corner.x-end[0])*k,p[1]+(corner.y-end[1])*k];
  }
  if(u<=seam && away===0)return p;
  const t=clamp((u-seam)/(1-seam)),root=flatPoint(seam,v);
  root[0]-=43*away;root[1]-=19*away;
  const top=1-v;
  const end=[corner.x-top*(1.4+4*peel),corner.y-depth*top*(1-.31*peel)];
  const curl=Math.sin(Math.PI*t)*Math.min(1,peel*4)*(1-.62*away);
  return [root[0]+(end[0]-root[0])*t+9*curl,root[1]+(end[1]-root[1])*t-11*curl];
}
export function outline(sheet,project){
  const edge=[];
  for(let i=0;i<=12;i++)edge.push(project(sheet,i/12,0));
  for(let i=12;i>=0;i--)edge.push(project(sheet,i/12,1));
  return edge;
}
export function paperDistance(p,props,q,state){
  if(p.id===6)return polygonDistance(q[0]-p.x,q[1]-p.y,padOutline);
  const sheet=folio(state,props);
  return polygonDistance(...q,outline(sheet,p.id===2?coverPoint:masterPoint));
}
export function inkFront(state,props,x,y){
  if(state.scene!==51)return null;
  const corner=props[2],pad=props[6];
  if(pad?.kind===732 && paperDistance(pad,props,[x,y],state)===0)return pad;
  if(corner.interactive && paperDistance(corner,props,[x,y],state)===0)return corner;
  return null;
}
