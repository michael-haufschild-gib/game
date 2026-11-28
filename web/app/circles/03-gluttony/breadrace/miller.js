import { oval,stroke } from "../../../cast/company/drawing.js";
import { rawToWorldY } from "../../../scenery/plates/registration.js";
import { balanceHeel,bakerCut,brassFace,crossArm,tongue } from "./scale.js";
import { border } from "./outlines.js";

const frame=rawToWorldY(15,419,274)/274;
export { balanceHeel };
export function millerPalm(room){
  // The small witness lever takes a fifth of the weighing stroke.
  return [339.2,265.8+(balanceHeel(room)-299)*.20/frame];
}
export function lever(ctx,palm){
  stroke(ctx,[[331,270.8],[335.8,270.8],palm,[343,palm[1]-.6]],"#886e4d",1.6);
  oval(ctx,335.8,270.8,1.45,1.45,"#534732");
  stroke(ctx,[[342.4,265],[342.4,274]],"#7a6648",1.3);
  stroke(ctx,[[341,270.1],[343.6,270.1]],"#dfc591",1.1);
}
export function telltale(ctx,room){
  const heel=balanceHeel(room),palm=millerPalm(room);
  stroke(ctx,[[palm[0]+3,palm[1]*frame],[348,279],[351,285],[581,285],[589,290],[586,heel]],"#524733",1.6);
  for(const [x,y] of [[348,279],[351,285],[581,285],[589,290]])oval(ctx,x,y,1.45,1.45,"#a2895f");
  border(ctx,brassFace);ctx.fillStyle="#514232";ctx.fill();
  stroke(ctx,bakerCut,"#efcea1",1.75);
  stroke(ctx,crossArm(heel),"#937e5d",1.5);
  stroke(ctx,tongue(heel),"#c8a16e",1.35);
}
