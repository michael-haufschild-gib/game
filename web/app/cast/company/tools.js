import { oval, stroke } from "./drawing.js";

function tackle(ctx, hand, contact, pivot) {
  stroke(ctx, [hand, pivot, contact], "#2b2118", 2.9);
  stroke(ctx, [hand, pivot, contact], "#a98b62", 1.05);
  oval(ctx, pivot[0], pivot[1], 4.3, 4.3, "#31271f");
  oval(ctx, pivot[0], pivot[1], 1.4, 1.4, "#b99a71");
}

function pole(ctx, hand, end) {
  stroke(ctx, [[hand[0], hand[1]+4], [end[0]-2, end[1]-4]], "#36291b", 3.2);
  stroke(ctx, [hand, [end[0]-2, end[1]-4]], "#b19464", 1.35);
  stroke(ctx, [[end[0]-2,end[1]-4], [end[0]+2,end[1]-6], end], "#c0ab87", 1.35);
}

function belay(ctx,action,origin,hand,end) {
  const working=action.tool==="haul-line";
  const eye=[action.beltWorldX-origin,action.beltY],pull=working?hand:eye;
  const slack=action.tool==="belt"?2:working?3:Math.min(23,5+Math.abs(pull[0]-end[0])*.17);
  const path=[eye,pull,[(pull[0]+end[0])/2,(pull[1]+end[1])/2+slack],end];
  stroke(ctx,path,"#2d251b",2.4);
  stroke(ctx,path,"#b19971",.95);
  oval(ctx,eye[0],eye[1],2.4,2,"#bc9260");
}
export function handling(ctx, action, origin) {
  if (action.phase === "approach") return;
  const hand = [action.handWorldX - origin, action.handY];
  const end = [action.contactWorldX - origin, action.contactY];
  ctx.save();
  if (action.tool === "tackle") tackle(ctx, hand, end, [action.pivotWorldX - origin,action.pivotY]);
  if (action.tool === "hook") pole(ctx, hand, end);
  if(["belt","belay","haul-line"].includes(action.tool))belay(ctx,action,origin,hand,end);
  if (action.phase !== "withdraw" && action.hands!==0) {
    oval(ctx, hand[0], hand[1], 2.25, 1.6, "#9a7654");
    stroke(ctx, [[hand[0]-1.7, hand[1]-.8], [hand[0]+1.3, hand[1]-.5]], "#d4ad7b", .75);
  }
  ctx.restore();
}
