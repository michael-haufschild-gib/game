export const base=30*960;
export const lips=[[783,310],[976,370]];
const roles=["ada","remi","ilda"];
const keep=n=>Math.max(0,Math.min(1,n));
export function mouth(w,role){
  if(role==="officer")return [866-5*.92,361-55*.92];
  const i=roles.indexOf(role),feet=f=>w.hearing_person(i,f);
  const child=role==="remi",size=child?.75:1.02;
  const phase=w.hearing_read(0),x=feet(0)-base;
  const seat=phase>=3&&(feet(11)===31||w.hearing_read(1)===1&&i!==0);
  const focus=i===0?868:phase<4?866:w.hearing_person(0,0)-base;
  const facing=Math.abs(feet(2))>8.1?feet(5):Math.sign(focus-x)||1;
  return [x+5*size*facing,feet(1)-(62-(seat?7:0))*size];
}
export function coupling(role,w) {
  const west=1-w.hearing_read(12),east=1-w.hearing_read(13);
  if(role==="officer")return [west,east];
  if(role==="ada")return [w.hearing_read(14),w.hearing_read(15)];
  if(w.hearing_read(1)===2&&w.hearing_read(0)>=3){
    const slot=w.hearing_read(role==="remi"?14:15);
    return [slot,slot];
  }
  return role==="remi"?[west,west*east*.63]:[west*east*.63,east];
}
function rainHood(w){
  const roll=w.hearing_read(9),c=Math.cos(roll),s=Math.sin(roll);
  const at=w.hearing_read(7)+4+roll*21,keel=w.hearing_read(8)-8;
  const half=19*Math.abs(Math.cos(w.hearing_read(20)))+5;
  const corners=[[-half,-18],[-half+4,-57],[-half*.5,-65],[0,-67],[half*.5,-66],
    [half-4,-61],[half,-21],[6,-18],[-2,-20]];
  return corners.map(([x,y])=>[at+x*c-y*s,keel+x*s+y*c]);
}
// Signed crossings give the part of the finite mouth-to-ear line inside the
// cloth. A listener beneath the overhang retains the open direct path.
function passage(source,ear,cloth){
  const dx=ear[0]-source[0],dy=ear[1]-source[1],length=Math.hypot(dx,dy);
  if(length<.001)return 0;
  const side=p=>dx*(p[1]-source[1])-dy*(p[0]-source[0]);
  let covered=0,a=cloth.at(-1),sa=side(a);
  for(const b of cloth){
    const sb=side(b);
    if((sa>0)!==(sb>0)){
      const fraction=sa/(sa-sb);
      const x=a[0]+(b[0]-a[0])*fraction,y=a[1]+(b[1]-a[1])*fraction;
      covered+=Math.sign(sb-sa)*keep(((x-source[0])*dx+(y-source[1])*dy)/(length*length));
    }
    a=b;sa=sb;
  }
  return keep(Math.abs(covered)*length/22);
}
export function geometry(w,role){
  const source=mouth(w,role),open=coupling(role,w),hood=rainHood(w);
  return {source,open,hood,role};
}
function acousticPath(source,ear,length,transmission,weight,colour){
  const dx=source[0]-ear[0],range=Math.hypot(dx,source[1]-ear[1]);
  const distanceGain=1/Math.sqrt(1+(range/92)**2);
  return {gain:weight*distanceGain*(.12+.88*transmission),pan:.83*Math.tanh(dx/120),
    cutoff:460+(colour-460)*transmission*distanceGain**.25,
    delay:Math.min(.115,(length+range)/(48*343))};
}
export function paths(s,listenerX,feetY){
  const ear=[listenerX-base,feetY-78];
  const direct=1-.89*passage(s.source,ear,s.hood);
  return [acousticPath(s.source,ear,0,direct,.49,3090),...lips.map((p,i)=>{
    const travel=Math.hypot(p[0]-s.source[0],p[1]-s.source[1])+54;
    return acousticPath(p,ear,travel,s.open[i],.27,2470);
  })];
}
