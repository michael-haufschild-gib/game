// A panel cut from the owner's coat turns with the elbow. Its hem stays at the cuff.
export function sleeve(c,image,start,end,[shoulder,cuff],cloth){
  const dx=end[0]-start[0],dy=end[1]-start[1],span=Math.hypot(dx,dy);
  if(span<.3)return;
  c.save();c.translate(...start);c.rotate(Math.atan2(dy,dx)-Math.PI/2);
  c.beginPath();c.moveTo(-shoulder,-1);
  c.quadraticCurveTo(-shoulder*.86,span*.41,-cuff,span);
  c.lineTo(cuff,span);c.quadraticCurveTo(shoulder*.68,span*.48,shoulder,-.7);
  c.closePath();c.fillStyle=cloth;c.fill();c.clip();
  if(image){
    const {width:w,height:h}=image;
    c.drawImage(image,w*.40,h*.34,w*.21,h*.33,-shoulder,-1,2*shoulder,span+2);
  }
  c.strokeStyle="rgba(50,37,32,.70)";c.lineWidth=.8;
  c.beginPath();c.moveTo(-shoulder+.45,1);c.lineTo(-cuff+.6,span-1.3);
  c.moveTo(-cuff,span-2.9);c.quadraticCurveTo(.5,span-.5,cuff+.2,span-2.1);c.stroke();
  c.strokeStyle="rgba(211,178,132,.58)";c.lineWidth=.62;
  c.beginPath();c.moveTo(-cuff,span-2.3);c.quadraticCurveTo(.6,span-.2,cuff,span-1.6);c.stroke();
  c.restore();
}
