import { propPicture } from "../plates/prop-picture.js";

export function fittedPrint(ctx,name,outline,rect){
  const art=propPicture(name);
  if(!art)return false;
  ctx.save();ctx.clip(outline);ctx.drawImage(art,...rect);ctx.restore();
  return true;
}

export function sheavePrint(ctx,radius){
  const art=propPicture("iron-sheave");
  if(!art)return false;
  ctx.drawImage(art,-radius,-radius,radius*2,radius*2);
  return true;
}

// Keep the interior below the load; weave the near lip across it afterwards.
export function backOfBasket(ctx){
  const art=propPicture("wicker-cradle");
  if(art)ctx.drawImage(art,-30,-4,60,25);
}
