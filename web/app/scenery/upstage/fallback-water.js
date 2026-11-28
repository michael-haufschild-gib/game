import { wingU } from "../plates/registration-pair.js";
import { waterContours } from "./masks.js";

const pieces=new WeakMap();
function surveyed(points) {
  if(pieces.has(points))return pieces.get(points);
  const path=new Path2D(),xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
  path.moveTo(...points[0]);
  for(const p of points.slice(1))path.lineTo(...p);
  path.closePath();
  const piece={path,l:Math.min(...xs),r:Math.max(...xs),t:Math.min(...ys),b:Math.max(...ys)};
  pieces.set(points,piece);
  return piece;
}

function tiles(ctx,reach,image,field,origin) {
  const ay=image.height/540;
  const left=ctx.getTransform().e;
  for(let y=reach.t;y<reach.b;y+=4) {
    const f=(y+2-reach.t)/(reach.b-reach.t);
    const row=Math.max(1,Math.min(22,Math.floor(f*24)))*128;
    for(let x=reach.l;x<reach.r;x+=9) {
      const col=Math.max(1,Math.min(126,Math.floor((x+origin)/7.5)));
      const i=row+col;
      const dx=(field[i+1]-field[i-1])*2.4,dy=(field[i+128]-field[i-128])*3.68+field[i]*.42;
      if(Math.abs(dx)+Math.abs(dy)<.09)continue;
      if(!ctx.isPointInPath(reach.path,left+x+4+dx,y+2+dy))continue;
      const sx=wingU(x+dx)*image.width,ex=wingU(x+dx+9)*image.width;
      ctx.drawImage(image,sx,(y+dy)*ay,ex-sx,4*ay,x,y,9,4);
    }
  }
}

export function paintRearWater(ctx,state,setting,left) {
  if(!state.riverField)return;
  for(const side of [0,1]) {
    const scene=setting.index+side;
    for(const points of waterContours(scene)) {
      const reach=surveyed(points);
      ctx.save();ctx.translate(left+side*960,0);ctx.clip(reach.path);
      tiles(ctx,reach,setting.plates[side],state.riverField,scene*960-state.riverOrigin);
      ctx.restore();
    }
  }
}
