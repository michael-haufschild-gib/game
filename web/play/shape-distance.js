export function spanDistance(x,y,a,b) {
  const dx=b[0]-a[0],dy=b[1]-a[1];
  const length2=dx*dx+dy*dy;
  const t=length2?Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/length2)):0;
  return Math.hypot(x-a[0]-t*dx,y-a[1]-t*dy);
}

export function polygonDistance(x,y,points) {
  let inside=false,nearest=Infinity;
  for(let i=0,j=points.length-1;i<points.length;j=i++) {
    const a=points[j],b=points[i];
    if((a[1]>y)!==(b[1]>y) && x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])inside=!inside;
    nearest=Math.min(nearest,spanDistance(x,y,a,b));
  }
  return inside?0:nearest;
}

export function unrotate(x,y,p) {
  const dx=x-p.x,dy=y-p.y;
  const cs=Math.cos(p.angle),sn=Math.sin(p.angle);
  return [dx*cs+dy*sn,dy*cs-dx*sn];
}
