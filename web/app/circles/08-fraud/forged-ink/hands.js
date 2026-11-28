import { folio,masterPoint } from "./geometry.js";

// The other thumb works along the unprinted near margin as the city skin
// comes away. Pick a reachable point on paper from the actual far shoulder.
export function bracingThumb(state,body){
  const a=state.action;
  if(state.scene!==51 || a.propId!==2 || a.tool!=="hand" || !a.contacted)return null;
  const sheet=folio(state,state.props),ox=state.origin-state.actorWorldX;
  const shoulder=body.shoulder;
  let best=null,score=Infinity;
  for(let i=1;i<=11;i++){
    const [x,y]=masterPoint(sheet,i/12,1);
    const candidate=[(ox+x)*state.facing,y-state.floorY+1];
    const distance=Math.hypot(candidate[0]-shoulder[0]+2.5,candidate[1]-shoulder[1]-1);
    if(distance>37)continue;
    const gap=Math.hypot(state.origin+x-a.handWorldX,y-a.handY);
    const weight=Math.abs(gap-16)+distance*.07;
    if(weight<score){score=weight;best=candidate;}
  }
  return best;
}
