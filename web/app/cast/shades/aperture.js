import { rawToWorldY } from "../../scenery/plates/registration.js";

export function registerOpening(scene,edge){
  const clip=edge.map(([x,y])=>[x,rawToWorldY(scene,x,y)]);
  const xs=clip.map(p=>p[0]),ys=clip.map(p=>p[1]);
  const x=Math.min(...xs),y=Math.floor(Math.min(...ys));
  return {clip,box:[x,y,Math.max(...xs)-x,Math.ceil(Math.max(...ys))-y]};
}
