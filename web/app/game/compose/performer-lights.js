import { actorLights } from "../../lighting/relighting/lights.js";

// A working wick registers when the room painter reaches its fitting.
// Several people at the same desk see one common set of sources.
export function houseLamps(state,prompt){
  if(state.renderer!=="Canvas 2D")return null;
  const rooms=state.locations??[state];
  let count=-1,lights;
  return ()=>{
    const n=rooms.reduce((sum,r)=>sum+(r.practicals?.length??0),0);
    if(n!==count){
      lights=actorLights({...state,carriedPractical:prompt},{});
      count=n;
    }
    return lights;
  };
}
