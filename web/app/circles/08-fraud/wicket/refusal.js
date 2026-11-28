import { performer,residentLamps } from "../../../engine/performers.js";
import { actors } from "../../../cast/company/resident-paper.js";
import { stampResident } from "../../../lighting/relighting/surface.js";
import { dressedClerk } from "./wardrobe.js";

function jaw(c,p,sheet,open){
  const [sx,sy,w,h,neck]=actors.clerk[1],scale=20.2/h;
  c.save();c.translate(p.x,p.y);c.scale(p.facing*p.size*p.profile,p.size);c.translate(p.lean,p.dip);
  c.translate(0,-54.3);c.rotate(p.head);c.translate(-w*neck*scale,-19.2);
  c.scale(scale,scale);c.translate(-sx,-sy);
  // The lower lip runs below the wire spectacles. The hinge stays beneath
  // the rear cheek while his original engraved jaw swings over the stock.
  c.beginPath();c.moveTo(1648,202);c.quadraticCurveTo(1664,192,1679,195);
  c.lineTo(1676,197+9*open);c.quadraticCurveTo(1662,198+7*open,1648,202);c.fillStyle="#643f34";c.fill();
  c.translate(1559,197);c.rotate(.076*open);c.translate(-1559,-197);
  c.beginPath();c.moveTo(1560,197);c.lineTo(1649,203);c.quadraticCurveTo(1666,195,1680,198);
  c.lineTo(1685,251);c.lineTo(1642,258);c.quadraticCurveTo(1586,244,1560,218);c.closePath();c.clip();
  c.drawImage(sheet,1556,193,132,69,1556,193,132,69);
  stampResident(c,"clerk","head",[sx,sy,w,h]);c.restore();
}
export function drawReply(c,r,p){
  const sheet=dressedClerk();
  const open=r.reducedMotion?r.wicket.reply*.6:r.wicket.mouth;
  if(!sheet || !(open>.02))return;
  performer(c,p.x,p.y,p.size,ctx=>jaw(ctx,p,sheet,open),residentLamps(c));
}
