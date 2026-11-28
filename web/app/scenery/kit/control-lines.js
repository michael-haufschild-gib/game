// Pulley return paths in room coordinates. Both the mason's drawing and the
// player's fingertip follow the same rope, including its change of direction.
import { purchaseLine } from "../../circles/01-limbo/apparatus/sump-purchase.js";

export function controlLine(scene,prop,grip) {
  const {x,y}=prop;
  if(scene===4 && prop.id===2)return purchaseLine(prop);
  if(scene>=7 && scene<=13) {
    const wheel=Math.min(y,grip.y)-19;
    return [[x,y],[x,wheel],[grip.x,wheel],[grip.x,grip.y]];
  }
  if(scene>=35 && scene<=41)return [[x,y],[x+3,y+13],[grip.x,grip.y-3]];
  if(scene===51 && prop.id<2)return [[x,y-12],[x,271],[x-13,267],[grip.x,grip.y]];
  if(scene>=56 && scene<=62)return [[x,y],[x+2,y+9],[grip.x,grip.y-4]];
  return [];
}
