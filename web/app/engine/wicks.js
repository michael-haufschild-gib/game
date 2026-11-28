// The placement drawing the wick owns the emitter. Nested props can rotate,
// scale or reflect in a mirror frame without needing a second position table.
const collectors=new WeakMap();

export function collectWicks(ctx,room,base) {
  const lights=[];
  room.practicals=lights;
  // Keep wick size, fuel and position in stage space. The backing raster
  // may have a different density on each axis after integer rounding.
  collectors.set(ctx,{lights,offset:base-room.origin,frame:ctx.getTransform().inverse()});
}
export function finishWicks(ctx) {collectors.delete(ctx);}
export function performerWicks(ctx,scratch,x,y) {
  const room=collectors.get(ctx);
  if(room)collectors.set(scratch,{...room,frame:room.frame.translate(x,y)});
}
function direction(m,slope,spread){
  if(!spread)return [0,0];
  const dx=m.a*slope+m.c,dy=m.b*slope+m.d;
  const y=Math.abs(dy)<1e-6?(dy<0?-1e-6:1e-6):dy;
  return [dx/y,Math.sign(y)*spread];
}
export function practical(ctx,x,y,{radius,power,tint,heat,width=0,height=0,slope=0,spread=0,optics}) {
  const recording=collectors.get(ctx);
  if(!recording)return;
  const m=recording.frame.multiply(ctx.getTransform());
  const scale=Math.sqrt(Math.abs(m.a*m.d-m.b*m.c));
  const atX=m.a*x+m.c*y+m.e+recording.offset, atY=m.b*x+m.d*y+m.f;
  const w=Math.abs(m.a)*width+Math.abs(m.c)*height,h=Math.abs(m.b)*width+Math.abs(m.d)*height;
  const source=[atX,atY,radius*(.65+.35*scale),power*Math.sqrt(scale),tint,heat,w,h,...direction(m,slope,spread)];
  if(optics)source.push(optics);
  recording.lights.push(source);
}
export function wick(ctx,x,y,radius=210,power=1.35,flame=1) {
  practical(ctx,x,y,{radius,power,tint:flame,heat:flame});
}
