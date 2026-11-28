import { oval,stroke } from "../../../cast/company/drawing.js";
import { castWard } from "./people.js";
import { worker } from "./costume.js";
import { teaCup,wood } from "./pieces.js";
export function splintAtWindow(s){
  if(!s?.invited||!s.route||s.rest<=.75)return null;
  const [x,y]=castWard(s).rocco.stiff,reach=Math.min(1,(s.rest-.75)/.17);
  return {x:167+.49*(39+x),y:357+.49*(y-418),reach};
}
export function shelterWindow(c,r){
  const s=r.truckle;if(!s?.invited)return;
  wood(c,[156,361],[184,360],2.5,"#8b7258");
  if(s.route===0 || (s.route===2 && s.rest<.64))return;
  const crew=castWard(s);
  // The same worker's cane and elbow come into view at the shelter's inner hatch.
  c.save();c.beginPath();c.rect(147,324,53,39);c.clip();c.translate(167,357);c.scale(.49,.49);
  c.translate(39,-418);
  worker(c,crew.rocco);
  if(s.route===1)worker(c,crew.agnese);
  const cup=crew.service?.cup??[-13,377];
  teaCup(c,...cup,s);
  c.restore();
  if(s.route===1)stroke(c,[[156,357],[167,356],[179,355]],"#b69a70",1.7);
  else {oval(c,179,357,1,1.7,"#302d29");oval(c,182,357,1,1.7,"#302d29");}
}
