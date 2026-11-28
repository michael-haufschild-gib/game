import { boxFrames,boxLives } from "./boxes.js";

function curtainRoom(stage){
  return stage.locations?.find(r=>r.scene===0)??(stage.scene===0?stage:null);
}
// A shutter knocks once as it swings open from a position already seen closed;
// the first sighting is silent. Between the two thresholds it keeps its last
// state, so a hover cannot rattle it.
function swungOpen(held,id,lean){
  const was=held.get(id);
  if(lean>.60 || lean<.28 || was===undefined)held.set(id,lean>.60);
  return lean>.60 && was===false;
}
export function shutterSound(){
  const held=new Map();
  return (stage,play)=>{
    const room=curtainRoom(stage);
    if(!room || !stage.started){held.clear();return;}
    const lit={...room,houseCall:stage.houseCall,reducedMotion:stage.reducedMotion};
    for(const id of [0,2]){
      if(swungOpen(held,id,boxLives(lit,id).lean))play("boxes/oak",id===0?.29:.20,room.origin+boxFrames[id].x);
    }
  };
}
