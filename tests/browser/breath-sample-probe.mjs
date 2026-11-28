import { worldBlock } from "../../web/app/engine/stage/world.js";
import { stageEffects } from "../../web/app/game/compose/stage-effects.js";

const world=worldBlock(stageEffects);
const bounds=world.offset("mistBounds"),drops=world.offset("mist"),origin=world.offset("origin");

function droplets(values){
  const [left,,right]=values.subarray(bounds,bounds+4);
  if(right<=left)return [];
  const mist=[],base=values[origin];
  for(let i=0;i<12;i++){
    const at=drops+i*4;
    const [x,y,radius,depth]=values.subarray(at,at+4);
    if(!radius)break;
    mist.push({x:x+base,y,radius,depth});
  }
  return mist;
}

function atRest(mist,destination){
  if(mist.length<4)return false;
  const latest=mist.at(-1);
  if(latest.y<312 || latest.y>350)return false;
  if(latest.x<destination-22 || latest.x>destination-8)return false;
  return mist.filter(p=>p.depth>.085).length>=3 && mist.every(p=>p.x<destination+2);
}

// Observe the ordinary painter after a public ground tap. Only copy the
// parcel data when the lip is at its new, left-facing resting position.
export function atPaintedMouth(destination){
  const queue=globalThis.GPUQueue.prototype,write=queue.writeBuffer;
  return new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>{
      queue.writeBuffer=write;
      reject(Error("No exhalation from Mara at the left-facing mark"));
    },20000);
    queue.writeBuffer=function(buffer,offset,data,...other){
      const result=write.call(this,buffer,offset,data,...other);
      if(buffer.label==="Theatre camera and incident light"){
        const mist=droplets(data);
        if(atRest(mist,destination)){
          clearTimeout(timer);queue.writeBuffer=write;resolve(mist);
        }
      }
      return result;
    };
  });
}
