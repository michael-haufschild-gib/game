import { worldBlock } from "../../web/app/engine/stage/world.js";

// Core fields lead the World block, so the camera's offset does not depend on effects.
const worldOrigin = worldBlock([]).offset("origin");

// Touch the world geometry at the camera submitted to the screen. A saved
// checkpoint can be two seconds behind a smooth follow pan on the first walk.
export function readPaintedCamera(page){
  return page.addInitScript(origin=>{
    const queue=globalThis.GPUQueue?.prototype;
    if(!queue)return;
    const write=queue.writeBuffer,submit=queue.submit;
    let next;
    queue.writeBuffer=function(buffer,offset,values,...rest){
      if(buffer.label==="Theatre camera and incident light" && offset===0){
        next={x:values[origin]+values[0],y:values[1],width:values[2]};
      }
      return write.call(this,buffer,offset,values,...rest);
    };
    queue.submit=function(...args){
      const result=submit.apply(this,args);
      if(next){globalThis.paintedCamera=next;next=null;}
      return result;
    };
  },worldOrigin);
}
