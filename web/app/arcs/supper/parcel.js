import { batchOnBoard } from "./kneading.js";
import { parcelFit,stockPiece,potTilt } from "./kneading-stock.js";

export function cloth(ctx,x,y){stockPiece(ctx,"parcel",parcelFit(x,y));}
export function potBundle(ctx,parcel,pot){
  // The knot is the grip. The mouth of the cloth tips towards the copper
  // while the pinched knot stays at Mara's actual hand.
  ctx.save();ctx.translate(parcel.x,parcel.y);ctx.rotate(potTilt(parcel,pot));
  cloth(ctx,0,0);ctx.restore();
}
export function boilingBatch(c,p,s){
  const hot=Math.max(0,Math.min(1,s.cooked));
  const y=p.y+12-18*hot,key=s.shape===2?"ear":"fat",w=key==="ear"?13:8;
  c.save();c.beginPath();c.rect(p.x-6.2,p.y-2,12.4,15.3);c.clip();
  c.globalAlpha=.46;stockPiece(c,key,[p.x-w/2,y-2,w,3.6]);c.restore();
  if(hot<.72)return;
  c.save();c.beginPath();c.ellipse(p.x,p.y-4,13.2,2.75,0,0,2*Math.PI);c.clip();
  stockPiece(c,key,[p.x-w/2,p.y-4.9+(1-hot)*7,w,3.6]);c.restore();
}
export function drawSupperParcel(ctx,room){
  if(!room.supperParcel || batchOnBoard(room))return;
  if(room.scene===17 && room.props.some(prop=>prop.kind===1221 && prop.state===1))return;
  cloth(ctx,room.actorX-8*room.facing,room.floorY-42);
}
