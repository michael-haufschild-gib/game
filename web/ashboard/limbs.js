import { garment } from "./paper.js";
// Worn cuffs and bare forearms taper around the joint, even across a deep fold.
export function jointPaper(c,[ax,ay],[bx,by],taper,material){
  const [top,tip]=taper,[colour,shadow,role]=material;
  const dx=bx-ax,dy=by-ay,d=Math.hypot(dx,dy);
  if(d<.15)return;
  c.save();c.translate(ax,ay);c.rotate(Math.atan2(dy,dx)-Math.PI/2);
  c.beginPath();c.moveTo(-top*.8,-.8);c.quadraticCurveTo(0,-top*.6,top*.83,-.7);
  c.quadraticCurveTo(top+.6,d*.32,tip,d);
  c.quadraticCurveTo(tip*.2,d+tip*.55,-tip*.77,d+.3);
  c.quadraticCurveTo(-top*.5,d*.57,-top*.8,-.8);c.closePath();c.clip();
  c.fillStyle=colour;c.fillRect(-top-2,-top,top*2+4,d+top+tip+1);
  if(role)garment(c,role+"-cloth",-top-1,-2,2*top+2,d+4);
  const glaze=c.createLinearGradient(-top,0,top,0);
  glaze.addColorStop(0,shadow);glaze.addColorStop(.52,"rgba(76,54,41,0)");glaze.addColorStop(1,"rgba(209,174,132,.38)");
  c.fillStyle=glaze;c.fillRect(-top-2,-top,top*2+4,d+top+tip+1);
  c.restore();
}
