// The brass cuff is on the upper arm. The detachable rod can share the
// elbow pin, while its padded grip hangs well clear of the cuff.
export function upperArmGrip(elbow) {
  return {x:469+(elbow.x-469)*.55,y:311+(elbow.y-311)*.55,rigged:false};
}
export function turnArm(press,x,y) {
  const pivot={x:469,y:311};
  const bearing=(u,v)=>Math.atan2(v-pivot.y,u-pivot.x);
  const radius=Math.hypot(press.base.x-pivot.x,press.base.y-pivot.y);
  const offset=Math.hypot(press.x-pivot.x,press.y-pivot.y)<5?0:
    bearing(press.base.x,press.base.y)-bearing(press.x,press.y);
  const angle=bearing(x,y)+offset;
  return {x:pivot.x+radius*Math.cos(angle),y:pivot.y+radius*Math.sin(angle)};
}
