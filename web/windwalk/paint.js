import { gangway } from "./gangway.js";
import { eastern, fittings, lastReturn,travellers } from "./workers.js";

export function paintWindwalk(ctx,room){
  if(!room.windwalk)return;
  if(room.scene===10||room.scene===11)gangway(ctx,room);
  if(room.scene===11)eastern(ctx,room);
  if(room.scene===13)lastReturn(ctx,room);
  travellers(ctx,room);
  fittings(ctx,room);
}
