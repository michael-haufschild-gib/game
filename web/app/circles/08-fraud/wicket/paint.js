import { engraving } from "../../../scenery/kit/material.js";
import { street } from "./street.js";
import { back } from "./back.js";
import { present,square } from "./present.js";
import { approachWicket } from "./wardrobe.js";
const places={50:street,53:back,55:present,63:square};
const stocks=new WeakMap();
export function paintWicket(ctx,room){
  if(room.started)approachWicket(room.scene);
  const render=places[room.scene];
  if(!room.started||!room.wicket||!render)return;
  if(!stocks.has(ctx))stocks.set(ctx,engraving(ctx));
  const e=kind=>room.props.find(p=>p.kind===kind);
  ctx.save();render(ctx,room,e,stocks.get(ctx));ctx.restore();
}
