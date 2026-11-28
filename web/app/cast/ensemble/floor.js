import { crossingX } from "../../scenery/terrain/thresholds.js";
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const solid=s=>s.kind===0||s.kind===2;
export function floorAt(spans,wx) {
  const s=spans.find(s=>solid(s)&&wx>=s.left&&wx<=s.right);
  if(!s)return 423;
  return s.y0+(s.y1-s.y0)*clamp((wx-s.left)/Math.max(1,s.right-s.left),0,1);
}
function joined(area) {
  const list=[];
  for(const s of area.terrain.filter(solid).sort((a,b)=>a.left-b.left)){
    const prev=list.at(-1);
    if(prev&&Math.abs(s.left-prev.right)<.2&&Math.abs(s.y0-prev.y1)<3){
      prev.right=s.right;prev.y1=s.y1;
    }else list.push({...s});
  }
  return list;
}
function passages(area) {
  let spaces=joined(area).map(s=>[s.left-area.origin,s.right-area.origin]);
  for(const roof of area.terrain.filter(s=>s.kind===5)){
    if(floorAt(area.terrain,roof.left+1)-Math.max(roof.y0,roof.y1)>84)continue;
    const a=roof.left-area.origin,b=roof.right-area.origin;
    spaces=spaces.flatMap(([l,r])=>[[l,Math.min(r,a)],[Math.max(l,b),r]]).filter(([l,r])=>r>l);
  }
  return spaces;
}
export function footing(area,home,face,dist) {
  const crossing=area.scene===63?960:crossingX(area.scene,area.terrain);
  const near=home<=crossing;
  let left=near?20:crossing+9,right=near?crossing-8:938;
  for(const anchor of Object.values(area.cast??{})){
    if(anchor<home)left=Math.max(left,(anchor+home)/2+3);
    if(anchor>home)right=Math.min(right,(anchor+home)/2-3);
  }
  const pockets=passages(area).map(([lo,hi])=>[Math.max(left,lo+13),Math.min(right,hi-13)])
    .filter(([a,b])=>b>=a);
  const candidates=pockets.length?pockets:[[left,right]];
  let start=home,best=Infinity,space=candidates[0];
  for(const p of candidates){
    const x=clamp(home,p[0],p[1]);
    if(Math.abs(x-home)<best){start=x;best=Math.abs(x-home);space=p;}
  }
  const ahead=clamp(start+face*dist,...space),back=clamp(start-face*dist,...space);
  const end=Math.abs(ahead-start)>=Math.abs(back-start)*.7?ahead:back;
  return {start,end};
}
