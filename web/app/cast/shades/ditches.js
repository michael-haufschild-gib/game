import { registerOpening } from "./aperture.js";
import { castSheet } from "./paper.js";

// The nearest dock appears through the ripped brown flat in the shop.
// Its rear trenches can still be seen through the next printer's arch.
const quay=[[251,267],[264,268],[282,265],[301,254],[321,252],[325,232],
  [337,229],[340,211],[355,201],[370,203],[390,192],[415,196],[438,202],
  [459,209],[479,212],[505,217],[531,220],[556,226],[585,232],[596,236],
  [595,254],[608,253],[627,263],[651,268],[674,276],[689,275],
  [691,408],[625,407],[576,408],[509,407],[457,408],[406,409],[353,410],[307,409],[250,411]];
const arch=[[104,427],[106,283],[110,256],[118,231],[134,212],[145,208],[156,213],
  [165,225],[170,246],[168,274],[163,404],[161,443],[130,443],[104,443]];
const recesses=new Map([[49,registerOpening(49,quay)],[50,registerOpening(50,arch)]]);
export function inkDitches(room,left){
  const opening=recesses.get(room.scene);
  if(!opening)return null;
  const [x,,w]=opening.box;
  if(left+960<=x || left>=x+w)return null;
  const art=castSheet("malebolge");if(!art)return null;
  const distance=(room.scene-49)*960;
  // At the far end of the camera's travel the two stages share one image.
  const drift=(distance+left)*.76;
  return {...opening,art,cutEdge:room.scene===49,picture:[51-distance+drift,186,876,325]};
}
