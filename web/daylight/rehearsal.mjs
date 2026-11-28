import { enter } from "../play/gestures-fixture.mjs";
export function fitting(g,kind){
  const p=g.play.snapshot().props.find(item=>item.kind===kind);
  if(!p)throw new Error("Missing daylight material "+kind);
  return p.id;
}
export async function warmKeeper(){
  const g=await enter(61);
  g.inspect(8);g.move(9,743,397);
  return g;
}
export function enterFrom(g,kind){
  g.inspect(fitting(g,kind));
  g.wait(.12);
}
export function thread(g){
  g.move(fitting(g,2502),478,403);
  g.wait(4);
  const s=g.play.snapshot(),corner=fitting(g,2503),hook=g.item(fitting(g,2504));
  const [x,y]=s.daylight.points[3],world=g.scene*960;
  g.play.down(world+x,y-3,3);
  g.play.move(world+hook.x,hook.y);
  g.play.up(world+hook.x,hook.y);
  if(!g.settle(corner))throw new Error("Mara did not take the proof where the finger held its margin");
}
export function keeperView(g){return g.play.snapshot().daylight;}
