import { rawToWorldY } from "../../scenery/plates/registration.js";
import { galleryArchitecture } from "./gallery-rail-edges.js";

const masks=new WeakMap();

function trace(points,scene){
  const path=new Path2D();
  const [[x,y],...rest]=points;
  path.moveTo(x,rawToWorldY(scene,x,y));
  for(const [px,py] of rest)path.lineTo(px,rawToWorldY(scene,px,py));
  path.closePath();
  return path;
}
function tracedMasks(rail,scene){
  const saved=masks.get(rail);
  if(saved)return saved;
  const left=rail.sill[0][0],right=rail.sill.at(-1)[0];
  const above=trace([...rail.sill,[right,-64],[left,-64]],scene);
  const iron=(rail.foreground??[]).map(outline=>{
    const window=new Path2D();
    window.rect(left,-64,right-left,668);window.addPath(trace(outline,scene));
    return window;
  });
  const paths={above,iron};masks.set(rail,paths);return paths;
}
// This clip is installed in the room's own coordinates before the individual
// performer turns. The same transparent edges reach the shadow and water planes.
export function behindGalleryRail(c,scene,person){
  const rail=galleryArchitecture[scene]?.[person.role];
  if(!rail)return false;
  const {above,iron}=tracedMasks(rail,scene);
  c.clip(above);
  for(const window of iron)c.clip(window,"evenodd");
  return true;
}
