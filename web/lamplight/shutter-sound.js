import { boxFrames,boxLives } from "./boxes.js";

export function shutterSound(){
  const held=new Map();
  return (stage,play)=>{
    const room=stage.locations?.find(r=>r.scene===0)??(stage.scene===0?stage:null);
    if(!room || !stage.started){held.clear();return;}
    for(const id of [0,2]){
      const {lean}=boxLives({...room,houseCall:stage.houseCall,reducedMotion:stage.reducedMotion},id);
      const was=held.get(id);
      if(lean>.60 && was===false)play("boxes/oak",id===0?.29:.20,room.origin+boxFrames[id].x);
      if(lean>.60 || lean<.28 || was===undefined)held.set(id,lean>.60);
    }
  };
}
