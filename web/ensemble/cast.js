import { cast } from "../company/puppet.js";
import { floorAt } from "./floor.js";
import { wrist } from "./movement.js";

export function worker(room,role,x,size,face=1){
  const ensemble=room.drama?.ensemble;
  return ensemble?.body(room,role,x,size,face)??{
    ...cast(x,floorAt(room.terrain??[],(room.origin??0)+x),size,face),profile:1,work:0,travel:0,
  };
}
export function carried(ctx,p,draw,far=false){
  const at=wrist(p,far);
  ctx.save();ctx.translate(at.x,at.y);ctx.scale(p.size*p.facing,p.size);
  draw(ctx);ctx.restore();
}
