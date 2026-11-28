import surveys from "./surveys.json" with {type:"json"};
import { rawToWorldY } from "../../scenery/plates/registration.js";

function placement(site,slot){
  const {size,crop,scene,lining,fuel}=site;
  const sx=960/size[0],sy=540/size[1];
  const [left,top,w,h]=crop,x=left*sx,width=w*sx;
  const y=rawToWorldY(scene,x,top*sy),bottom=rawToWorldY(scene,x,(top+h)*sy);
  const shear=(rawToWorldY(scene,x+width,top*sy)-y)/width;
  return {slot,x,y,width,height:bottom-y,shear,lining,w,h,fuel};
}

const mouths=new Map(surveys.map((site,i)=>[site.scene,placement(site,i)]));
export const mouthFor=scene=>mouths.get(scene);

// The compositor and every receiver use the same registered fuel rectangle.
export function gasPosition(mouth,u,v){
  const [left,top,width,height]=mouth.fuel;
  const dx=(left+u*width)*mouth.width/mouth.w;
  return [mouth.x+dx,mouth.y+dx*mouth.shear+(top+v*height)*mouth.height/mouth.h];
}

export function gasRadius(mouth,halfX,halfY){
  return [halfX*mouth.fuel[2]*mouth.width/mouth.w,halfY*mouth.fuel[3]*mouth.height/mouth.h];
}

// Exposure of the refractory lining and photographic ironwork to the burning charge.
export const bedExposure=power=>1-Math.exp(-Math.max(0,power)*17);
