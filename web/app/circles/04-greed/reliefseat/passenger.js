import { cast,drawPuppet } from "../../../cast/company/puppet.js";
import { oval,stroke } from "../../../cast/company/drawing.js";
const unit=n=>Math.max(0,Math.min(1,n));
const ease=n=>{const x=unit(n);return x*x*(3-2*x);};
function toward(a,b,f){return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f];}
export function passenger(s){
  const upper=[800,363],prop=[812+111*s.axle+11,340+114*s.axle-16];
  const lower=s.fit===2;
  const arrive=lower?ease((s.trial-.16)/.35):0,leave=lower?ease((s.trial-.67)/.31):0;
  const beside=[prop[0]-12,prop[1]+29];
  const [x,y]=toward(toward(upper,beside,arrive),[888,425],leave);
  const hand=lower && s.trial>=.51?[x+12,y-29]:toward([x+4,y-30],[s.lenaX-7,s.lenaY-30],s.fit===1?ease((s.trial-.73)/.23):0);
  const picked=lower && s.trial>=.51;
  return {x,y,hand,back:picked?hand:prop,walking:(arrive>0 && arrive<1)||(leave>0 && leave<1)};
}
export function witnessPassenger(ctx,s,t){
  const p=passenger(s),body=cast(p.x,p.y,.69,1);
  body.hand=[(p.hand[0]-p.x)/body.size,(p.hand[1]-p.y)/body.size];
  body.far=[-7,-33];body.lean=s.angle*4;body.head=s.fit===1?.15:-.1;
  if(p.walking)body.soles=[[-5+3*Math.sin(t*7),-1],[5-3*Math.sin(t*7),-1]];
  drawPuppet(ctx,"usher",body);
  // His lace stock, reserved-house livery and white hand distinguish this
  // customer from the public clerk in the lower window.
  stroke(ctx,[[p.x-3,p.y-37],[p.x+3,p.y-34],[p.x+2,p.y-30]],"#d4c5a5",2);
  oval(ctx,...p.hand,2.5,1.8,"#cbbfa2");
}
