import { lightsInView } from "../incident.js";
import { collectWicks,finishWicks } from "../../engine/wicks.js";
import { promptWick } from "../../scenery/practicals/prompt/lantern.js";

export function carriedSource(state,lamp){
  if(lamp?.hooded || (!lamp && !state.promptAt))return [];
  let pose=new DOMMatrix();
  const probe={getTransform:()=>pose},record={origin:0};
  collectWicks(probe,record,0);
  if(lamp){
    pose=pose.translate(state.actorX,state.floorY).scale(state.facing,1)
      .translate(...lamp.point).rotate(lamp.angle*180/Math.PI);
  }else pose=pose.translate(state.promptAt.x,state.promptAt.y);
  promptWick(probe);
  finishWicks(probe);
  return record.practicals;
}

export function actorLights(state,body){
  if(state.renderer!=="Canvas 2D")return null;
  const base=(state.cameraX??state.origin+480)-480;
  const source=state.carriedPractical?.wick??carriedSource(state,body.lamp)[0];
  const scene=state.carriedPractical?.scene??state.scene;
  const locations=(state.locations??[state]).map(room=>{
    if(room.scene!==scene || !source)return room;
    const practicals=room.practicals??[];
    const registered=practicals.some(p=>p.every((v,i)=>Math.abs(v-source[i])<.001));
    return registered?room:{...room,practicals:[...practicals,source]};
  });
  return lightsInView({...state,locations},base);
}
