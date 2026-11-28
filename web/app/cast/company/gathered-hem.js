import { stampResident } from "../../lighting/relighting/surface.js";

// The waist bears on the pelvis. Beneath it the old cloth bulges over a
// bent knee. Keep the photographed neck and the two planted shoes registered.
export function gatheredHem(ctx,img,rect,height,pose,role){
  if(!pose || pose.dip<2)return false;
  const ground=Math.min(...(pose.soles??[[0,-1],[0,-1]]).map(foot=>foot[1]));
  const hem=-56+height,shorten=Math.max(0,hem-(ground-3-pose.dip));
  if(shorten<.2)return false;
  const [sx,sy,sw,sh,neck]=rect,w=height*sw/sh;
  const lift=Math.min(shorten,height*.58),bend=Math.min(8,lift*.48);
  const rows=[[0,0,0],[.25,0,0],[.48,.25*bend,-.17*lift],[.69,bend,-.51*lift],
    [.84,.79*bend,-.69*lift],[1,.46*bend,-lift]];
  for(let i=1;i<rows.length;i++){
    const [a,xa,ya]=rows[i-1],[b,xb,yb]=rows[i];
    const top=-56+a*height+ya,h=(b-a)*height+yb-ya;
    ctx.save();ctx.transform(1,0,(xb-xa)/h,1,xa,top);
    const dest=[-w*neck,0,w,h+.035];
    ctx.drawImage(img,sx,sy+a*sh,sw,(b-a)*sh,...dest);
    stampResident(ctx,role,"coat",dest,[a,b]);ctx.restore();
  }
  return true;
}
