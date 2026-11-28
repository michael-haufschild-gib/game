import { withColdHearth } from "../../circles/09-treachery/frost-kitchen/hearth.js";
import { decodePlate,platePath } from "./places.js";

// Older checkpoints have no print of the range. The opening ice above it
// is common to both memories while native restoration checks the keeper.
function iceDetail(plate){
  const paper=document.createElement("canvas");
  paper.width=960;paper.height=540;
  paper.getContext("2d").drawImage(plate,plate.width*.31,0,plate.width*.54,
    plate.height*.54,0,0,paper.width,paper.height);
  return paper;
}

export async function winterPoster(saved){
  const plate=await decodePlate(platePath(56));
  const ink=typeof saved?.frostHearth==="boolean"
    ?withColdHearth(plate,saved.frostHearth):iceDetail(plate);
  ink.className="winter-print";
  ink.setAttribute("aria-hidden","true");
  document.querySelector("#projection").before(ink);
  return plate;
}
