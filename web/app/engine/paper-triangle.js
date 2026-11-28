// Transfer a piece of original paper between its three measured bearings.
function clip(c,corners,lap){
  const cx=(corners[0][0]+corners[1][0]+corners[2][0])/3;
  const cy=(corners[0][1]+corners[1][1]+corners[2][1])/3;
  c.beginPath();
  for(const [i,[x,y]] of corners.entries()){
    const dx=x-cx,dy=y-cy,scale=lap/Math.max(1,Math.hypot(dx,dy));
    if(i)c.lineTo(x+dx*scale,y+dy*scale);
    else c.moveTo(x+dx*scale,y+dy*scale);
  }
  c.closePath();c.clip();
}
export function paperTriangle(c,image,src,dst,lap=0){
  const [[a,b],[d,e],[f,g]]=src,[[u,v],[w,x],[y,z]]=dst;
  const area=(d-a)*(g-b)-(f-a)*(e-b);
  const xx=((w-u)*(g-b)-(y-u)*(e-b))/area,xy=((y-u)*(d-a)-(w-u)*(f-a))/area;
  const yx=((x-v)*(g-b)-(z-v)*(e-b))/area,yy=((z-v)*(d-a)-(x-v)*(f-a))/area;
  c.save();clip(c,dst,lap);
  c.transform(xx,yx,xy,yy,u-xx*a-xy*b,v-yx*a-yy*b);
  c.drawImage(image,0,0);c.restore();
}
