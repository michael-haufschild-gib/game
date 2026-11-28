function joint(w) {
  const pin=w.save(1);
  if(pin===2)return "The pin passes through the finger eye. When Mara lowers the upper arm, the long forearm turns the other way.";
  if(pin===1)return "The rod hangs from the elbow eye. The two short arms fold together. Their shadow keeps pointing up the painted stair.";
  return "The pin hangs clear. Beside the elbow a hole shows black against the muslin. The little finger has another.";
}
function step(w) {
  const gap=w.meter(8)-w.meter(9);
  if(Math.abs(gap)<8)return "The stool’s shadow fills the missing tread. Its worn front edge joins the stair on the muslin.";
  return gap<0?"The stool’s shadow ends to the left of the broken stair. A strip of light still lies between the two.":
    "The stool’s shadow has passed the break. Its right leg falls across the painted riser.";
}
function hand(w) {
  if(w.meter(10)<=.28)return "The lamp smokes behind its shutter. The brown hand on the muslin holds its pose when Mara moves the wooden one.";
  if(w.save(1)!==2)return joint(w);
  const dy=w.meter(7)-w.prop(4,2),dx=w.meter(4)-w.prop(4,1);
  if(Math.hypot(dx,dy)<6.5) {
    const light=w.meter(10)>.62?"":"The shutter still shades the lower thread. ";
    return "The fingertip’s shadow reaches the bright brass latch. "+light+step(w);
  }
  if(Math.abs(dy)>=Math.abs(dx))return dy<0?"The shadow of the little finger passes above the polished latch. Its dark nail falls across the paint.":
    "The finger’s shadow hangs below the brass latch. Light passes between the nail and the worn plate.";
  return dx<0?"The shadow ends just short of the brass latch. The dark nail moves across the cloth as Mara works the shoulder.":
    "The finger’s shadow reaches past the latch. Brass gleams against the narrow part of its wrist.";
}
function shutter(w) {
  if(w.meter(10)<=.28)return hand(w);
  if(w.meter(10)<=.62)return "A narrow slit lights the finger eye. Two hands show on the cloth, but the rail below the stair is still in shade.";
  return "The shutter clears the flame. One hand is brown paint. The other moves with the wooden usher; his stool casts a tread under it.";
}
export function usherContact(w,id) {
  if(id===3)return shutter(w);
  if(id===2)return w.meter(10)>.28?step(w):"The four stool legs stand in the lamplight leaking under the shutter.";
  if(id===5)return "Mara feels a brass-lined eye at the finger. "+joint(w);
  if(id===6)return "Mara feels the hollow brass eye at the elbow. "+joint(w);
  if(id===1)return joint(w);
  return hand(w);
}
export function usherPlacement(room,w,id) {
  return room===5 && id<4?usherContact(w,id):"";
}
export function usherBarrier(w) {
  return "The exit line goes back through two holes in the muslin. "+hand(w);
}
