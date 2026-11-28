import { paintDaylight } from "../../web/app/circles/09-treachery/daylight/paint.js";
import { atTable } from "../../web/app/circles/09-treachery/daylight/lucia.js";

function pixels(room,rect){
  const [x,y,w,h]=rect;
  const canvas=document.createElement("canvas");canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext("2d",{willReadFrequently:true});
  ctx.translate(-x,-y);paintDaylight(ctx,room);
  return ctx.getImageData(0,0,w,h).data;
}
function changed(before,after,rect){
  const a=pixels(before,rect),b=pixels(after,rect);
  let moved=0;
  for(let i=0;i<a.length;i+=4){
    if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>27)moved++;
  }
  return moved;
}
function contact(s){
  const p=atTable(s.morning,0),h=p.hand,a=p.angle;
  const nx=h[0]+13*Math.cos(a)+10*Math.sin(a),ny=h[1]+13*Math.sin(a)-10*Math.cos(a);
  return Math.hypot(nx-p.card[0],ny-p.card[1]);
}
export function daylightReadback([w,pressing,e,c,side,back]){
  const window=[271,274,125,80];
  return {card:changed(w,pressing,window),paper:changed(w,e,[538,375,82,77]),
    loss:changed(pressing,c,window),parallax:changed(side,back,[392,274,149,84]),
    wetTip:w.daylight.points[8],dryTip:e.daylight.points[8],
    wrist:[contact(w.daylight),contact(pressing.daylight)],coldBeat:c.daylight.morning};
}
