import { garments } from "./people.js";
import { canvasRoof,hearths,iron } from "./scenery.js";

export function drawRoofSeam(c,room){
  const s=room.roofseam;
  if(!s||(room.scene!==13&&room.scene!==14))return;
  const left=(room.scene-14)*960;
  c.save();c.beginPath();c.rect(0,0,960,540);c.clip();
  c.translate(-left,0);
  canvasRoof(c,s,room);
  hearths(c,s,left,room);
  garments(c,s,left);
  iron(c,s,left);
  c.restore();
}
