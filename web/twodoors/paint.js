import { doorway } from "./street-paint.js";
import { neighbours } from "./residents.js";
import { pressman } from "./printer.js";
import { press } from "./proof.js";
import { forme,daylight } from "./forme.js";
import { note,sigil } from "./paper.js";
export function drawTwoDoors(c,r){
  const s=r.twoDoors;if(!s)return;
  if(r.scene===60){forme(c,r,s);return;}
  if(r.scene===63){daylight(c,s);return;}
  if(r.scene!==53&&r.scene!==54)return;
  doorway(c,r,s);
  if(r.scene===54){press(c,s,r.props);pressman(c,s);}
  neighbours(c,r,s);
}
export function drawDoorPost(c,r){
  const s=r.twoDoors;if(!r.showMara||!s?.carried)return;
  const face=r.facing??1;
  c.save();c.translate(r.actorX+4*face,r.floorY-30);c.scale(face,1);c.rotate(-.14);
  if(!s.posts)note(c,0,0,13,10,"#a18e73");
  note(c,-2,2,13,10);sigil(c,4,6,s.outward,.66);
  c.restore();
}
