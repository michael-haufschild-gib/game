import { kitchen } from "./kitchen.js";
import { carriage } from "./carriage.js";
import { isSupper } from "./voices.js";

export function paintSupper(ctx,room){
  if(!room.supper)return;
  const parts=room.props.filter(p=>isSupper(p.kind));
  if(!parts.length)return;
  ctx.save();
  if(room.scene<=19)kitchen(ctx,room,parts);
  else carriage(ctx,room,parts);
  ctx.restore();
}
