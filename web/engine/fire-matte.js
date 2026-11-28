import { curtainPanel } from "../rigging/violence/outlines.js";
import { ports } from "./fire-curtain.js";
import { fluxAt } from "../lamplight/projection.js";

let aperture;
export function ironMatte(){
  if(aperture)return aperture;
  aperture=new Path2D(curtainPanel.svg);
  for(const [x,y,w,h] of ports){
    aperture.moveTo(x+w,y);aperture.ellipse(x,y,w,h,0,0,2*Math.PI);
  }
  return aperture;
}

function project(ctx,s,lamp,t){
  const mag=1/(1-t);
  ctx.save();ctx.translate((s.x-t*lamp[0])*mag,(s.y-t*lamp[1])*mag);
  ctx.scale(mag,mag);ctx.rotate(s.tilt);ctx.scale(s.width/100,1);
  ctx.fill(ironMatte(),"evenodd");ctx.restore();
}

// Accumulate the fraction of illumination taken by the same sheet from
// each upstage source. The carried candle and the ambient fill stay present.
export function paintCurtainMask(ctx,area,scale,lights){
  const [ox,oy,w,h]=area,[sx,sy]=scale;
  const x=(ox+w/2)/sx,y=(oy+h/2)/sy;
  const total=.48+lights.reduce((sum,s)=>sum+fluxAt(x,y,s.lamp,s.shape),0);
  ctx.save();ctx.setTransform(sx,0,0,sy,-ox,-oy);
  ctx.globalCompositeOperation="lighter";
  for(const source of lights){
    if(!source.curtains?.length || !source.castFraction)continue;
    ctx.fillStyle="rgba(0,0,0,"+fluxAt(x,y,source.lamp,source.shape)/total+")";
    for(const sheet of source.curtains)project(ctx,sheet,source.lamp,source.castFraction);
  }
  ctx.restore();
}
