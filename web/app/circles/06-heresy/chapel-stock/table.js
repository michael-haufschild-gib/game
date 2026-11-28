import { oval } from "../../../cast/company/drawing.js";
import { tail } from "../apparatus/archive.js";
import { louverClevis,retainingPin,smokeDrawer,stands,wallFittings } from "./cabinet.js";
import { ashPan,chapelPart,fittedBook } from "./geometry.js";
import { printPiece } from "./pieces.js";

export function chapelTable(c,s,onPaper){
  const [vent,tongue,,hood,,,tack,wick]=s.props;
  if(!wick)return;
  wallFittings(c);stands(c);printPiece(c,ashPan());
  smokeDrawer(c,tongue);
  for(const id of [7,0,2,1,3,4,5]){
    const p=s.props[id];
    if(!p.visible)continue;
    const fit=id===5?fittedBook(s):chapelPart(p,s.props);
    printPiece(c,fit);
    if(id===4 || id===5)onPaper?.(c,s,fit);
  }
  // This pierced hole in the swivel shows the wick. The separate optical
  // renderer collects the emitted light at these same stage coordinates.
  oval(c,wick.x,wick.y,1.55,1.65,"#382b23");
  oval(c,wick.x,wick.y,.85,1.10,"#efcb8d");
  louverClevis(c,vent);tail(c,s,vent);tail(c,s,hood);retainingPin(c,tack);
}
