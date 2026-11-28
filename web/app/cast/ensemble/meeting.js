// A tap directly on a person can ask for the same hand as the object.
// A machine handle painted in front of someone's coat keeps its own hit.
import { hitProp } from "../../game/input/handholds.js";
import { polygonDistance } from "../../scenery/kit/shape-distance.js";
function gap(mark,x,y){
  if(mark.outline){
    const paper=polygonDistance(x-mark.outline.x,y-mark.outline.y,mark.outline.points);
    return mark.offer?Math.min(paper,Math.hypot(x-mark.offer.x,y-mark.offer.y)):paper;
  }
  return Math.hypot(x-mark.x,y-mark.y);
}
function hardware(j,scene,x,y,radius){
  const previous=j.rooms.active;
  j.rooms.select(scene);
  const hit=hitProp(j.wasm,scene,x,y,radius,j);
  j.rooms.select(previous);
  return hit?.prop.interactive?hit.distance:Infinity;
}
export function meet(j,scene,stage,x,y,radius){
  const direct=stage.marks.map(mark=>({mark,d:gap(mark,x,y)}))
    .sort((a,b)=>a.d-b.d)[0];
  if(direct?.d<=Math.max(15,radius)){
    if(direct.d>2 && hardware(j,scene,x,y,radius)+2<direct.d)return null;
    return {scene,mark:direct.mark};
  }
  const people=stage.players.filter(p=>p.body || (p.role==="silvio" && stage.pinnedGuide));
  const distance=p=>p.role==="silvio"
    ? Math.hypot((x-p.x)/(17+radius*.3),(y-p.feetY+61)/(41+radius*.3))
    : Math.hypot((x-p.x)/(13*p.scale+radius*.3),(y-p.feetY+43*p.scale)/(25*p.scale+radius*.3));
  const person=people.sort((a,b)=>distance(a)-distance(b))[0];
  if(!person||distance(person)>1)return null;
  const cue=stage.marks.find(mark=>mark.role===person.role);
  if(!cue)return null;
  return Number.isFinite(hardware(j,scene,x,y,radius))?null:{scene,mark:cue};
}
