import { beyondRope } from "../../cast/costume/shoes/court.js";
import { threshold } from "../../scenery/terrain/thresholds.js";
import { ashThreshold } from "../../circles/07-violence/ashwood/voices.js";
import { iceThreshold } from "../../circles/09-treachery/breakwater/voices.js";
import { usherBarrier } from "../../circles/01-limbo/usher-reading.js";
import { rowBarrier } from "../../circles/01-limbo/row-reading.js";
import { afterBellBarrier } from "../../circles/02-lust/apparatus/drum-words.js";

const barriers={
  chain:"The chain takes Mara’s weight and comes tight.",
  rail:"Mara presses the rail. The timber bends under her palm and holds.",
  flat:"The painted flat is still braced from behind.",
  wicket:"The wicket has dropped into both its guides. Mara can feel the pin in its slot.",
  gauze:"Mara puts her hand to the gauze. A hauling line still bears its iron hem.",
};
const shoes=[
  "At the cord, Mara looks back. Lucia’s two shoes are still on the sill by the entrance.",
  "Mara feels the damp slip in her hand. There was packing in the other shoe too.",
  "Silvio is holding up his lamp beside Lucia’s shoes. The mark on the slip needs that light.",
  "Across the boards one shoe is still lying on its side. Mara had meant to leave them together.",
];
function storyCord(j,mark) {
  if(j.scene===0) {
    const step=j.drama.book.get(0)?.length ?? 0,at=j.requestedCrossing;
    if(step<2 && at && beyondRope(at.lookX,at.lookY))return "Those are satin stage heels beyond the cord. Lucia’s were brown and flat. Mara can still see the white packing in them on the entrance sill.";
    return shoes[step];
  }
  return "Mara lets the cord fall back. "+mark.label+".";
}
export function thresholdReading(j) {
  const office=Object.values(j.workshops).map(work=>work.threshold?.(j)).find(Boolean);
  if(office)return office;
  const mark=j.drama.nextAtEdge(j);
  if(mark)return storyCord(j,mark);
  const obstruction=ashThreshold(j)||iceThreshold(j);
  if(obstruction)return obstruction;
  const crossing=({5:usherBarrier,6:rowBarrier,13:afterBellBarrier})[j.scene];
  if(crossing && !j.solved)return crossing(j.wasm);
  const here=j.snapshot();
  return barriers[threshold(here).type];
}

export function feelCrossing(j,dt) {
  const attempt=j.requestedCrossing;
  if(!attempt)return;
  if(attempt.at!==j.trail.gate){j.requestedCrossing=null;return;}
  if(Math.abs(j.trail.x-attempt.at+13)>3 || !j.trail.supported)return;
  attempt.age+=dt;
  if(attempt.age>=.46 && !attempt.spoke){
    attempt.spoke=true;
    j.line(thresholdReading(j));
    j.evidence.clue(j.scene,"felt-crossing");
  }
  if(attempt.age>=1.17)j.requestedCrossing=null;
}

const grips={chain:[13,-47],rail:[7,-40],flat:[4,-42],gauze:[11,-57],wicket:[7,-50]};
export function crossingPose(j) {
  const attempt=j.requestedCrossing;
  if(!attempt || attempt.age<=0)return null;
  const room={scene:j.scene,origin:j.scene*960,terrain:j.trail.terrain(j.scene)};
  const pass=threshold(room);
  const story=j.trail.storyGate===attempt.at;
  const [dx,dy]=story?[0,-17]:grips[pass.type];
  const fraction=Math.max(0,Math.min(1,attempt.age/.46,(1.17-attempt.age)/.36));
  const blend=fraction*fraction*(3-2*fraction);
  const baseX=j.trail.x+7,baseY=j.floorY-46;
  const endX=attempt.at+dx,endY=(story?j.floorY:pass.floor)+dy;
  return {room:j.scene,mode:"inspect",phase:"reach",tool:"hand",progress:blend,
    contacted:fraction>=1,load:.24,handWorldX:baseX+(endX-baseX)*blend,handY:baseY+(endY-baseY)*blend,
    contactWorldX:endX,contactY:endY,facing:1};
}
