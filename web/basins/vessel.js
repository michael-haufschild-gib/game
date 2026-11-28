export function vessel(slot,left,right,level,bottom,options={}){
  return {slot,left,right,level,depth:Math.max(0,bottom-level),inlet:.18,rate:0,contacts:[],...options};
}
export function immersed(x,tip,width,height) { return {x,tip,width,height}; }
export function wetPart(tank,object){
  const half=object.width/2;
  const span=Math.max(0,Math.min(object.x+half,tank.right)-Math.max(object.x-half,tank.left));
  const depth=Math.max(0,Math.min(object.height,object.tip-tank.level,tank.depth));
  return {at:Math.min(1,Math.max(0,(object.x-tank.left)/(tank.right-tank.left))),area:span*depth};
}
export function basinLine(left,right,mean,field,scale=1){
  const samples=field?.height;
  const base=mean-(field?.rise??0)*scale;
  if(!samples)return [[left,base],[right,base]];
  const step=(right-left)/(samples.length-1);
  return Array.from(samples,(wave,i)=>[left+i*step,base-wave*scale]);
}
export function paintSurface(ctx,points,bottom,water,highlight) {
  ctx.beginPath();
  for(const [x,y] of points)ctx.lineTo(x,y);
  ctx.lineTo(points.at(-1)[0],bottom);ctx.lineTo(points[0][0],bottom);ctx.closePath();
  ctx.fillStyle=water;ctx.fill();
  ctx.beginPath();
  for(const [x,y] of points)ctx.lineTo(x,y);
  ctx.strokeStyle=highlight;ctx.lineWidth=1.15;ctx.stroke();
}
