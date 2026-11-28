import { apertureOffset,flameOffset,lightCount } from "../engine/relief.js";
import { galleryDepth,ironDepth,ironInView } from "../engine/fire-curtain.js";
import { houseFixtures } from "./architecture.js";
import { fluxAt } from "./projection.js";
import { readingAperture } from "../chapel-air/lamp.js";
import { bearing,ferryOptics } from "../witness-lantern/fit.js";

const pinpoint=[0,0,0,0],black=[-1200,-1200,100,0];

function fromFitting(room,[x,y,r,power,flame,heat=flame,w=0,h=0,slope=0,spread=0,optics]){
  const shape=w+h || spread?[w,h,slope,spread]:pinpoint;
  if(optics==="reading-hood")shape.shaft=readingAperture(room);
  if(optics==="ferry-sights")shape.ferry=ferryOptics(bearing(room));
  return {lamp:[x,y,r,power],flame,heat,shape};
}
function recorded(room,t){
  const fixtures=houseFixtures(room).map((source,i)=>({...source,castFraction:ironDepth/galleryDepth,chapelWindow:room.scene===36 && i===0}));
  for(const fitting of room.practicals??[])fixtures.push(fromFitting(room,fitting));
  return fixtures.map(source=>{
    const [x,y,r,strength]=source.lamp;
    const flutter=room.reducedMotion||source.measured?0:.026*Math.sin(t*3.7+x)+.016*Math.sin(t*7.3+y);
    return {...source,lamp:[x,y,r,strength*(1+source.heat*flutter)]};
  });
}

// The full registered cast fits including the busiest three-room seam.
// If more fittings are added, select by incident energy across this view.
function contribution(source,width){
  const {lamp,shape}=source;
  const x=Math.max(480-width/2,Math.min(480+width/2,lamp[0]));
  return Math.max(fluxAt(x,lamp[1],lamp,shape),fluxAt(x,370,lamp,shape));
}
export function lightsInView(state,base){
  const rooms=state.locations??[{...state,origin:state.scene*960}];
  const curtains=ironInView(rooms,base);
  const sources=rooms.flatMap(room=>{
    const list=recorded({...room,houseCall:state.houseCall,reducedMotion:state.reducedMotion},state.time??0);
    for(const src of list){
      src.lamp[0]+=room.origin-base;src.curtains=curtains;
      if(src.vent)src.vent=[src.vent[0]+room.origin-base,...src.vent.slice(1)];
    }
    return list;
  });
  if(sources.length<=lightCount)return sources;
  const width=state.viewWidth??960;
  return sources.sort((a,b)=>contribution(b,width)-contribution(a,width)).slice(0,lightCount);
}

export function writeSources(buffer,sources){
  for(let i=0;i<lightCount;i++){
    const s=sources[i];
    buffer.set(s?.lamp??black,8+4*i);
    buffer[flameOffset+i]=s?.flame??0;
    buffer.set(s?.shape??pinpoint,apertureOffset+i*4);
  }
}
