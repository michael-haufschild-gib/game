// The rear toe is on the same sloping plank as the front. The shoe atlas
// measures each boot from its heel to its toe, so pitch has a facing sign.
function sole(s,x,face,heel,lift){
  const floor=s.sill(heel);
  const pitch=Math.atan((s.sill(heel+8.5*face)-floor)/8.5);
  return [(heel-x)*face,floor-s.sill(x)-lift-1,pitch];
}

// The two pairs of nailheads on each thirty-two-unit board form Tilde's
// footfalls in either direction. This registration survives a save mid-step.
function footfall(s,i,face){
  const origin=-95-.64+i*16;
  const distance=(s.x-origin)/32,board=Math.floor(distance),phase=distance-board;
  const t=Math.max(0,(phase-.61)/.39);
  const heel=origin+board*32+9.4+32*t*t*(3-2*t);
  const walking=s.phase===2 || s.phase===4;
  const swing=walking?3.9*Math.sin(t*Math.PI):0;
  return sole(s,s.x,face,heel,swing);
}
export function carrierSoles(s,face){return [footfall(s,0,face),footfall(s,1,face)];}
export function bakerSoles(s,x){return [sole(s,x,-1,x+7.3,0),sole(s,x,-1,x-6.4,0)];}
