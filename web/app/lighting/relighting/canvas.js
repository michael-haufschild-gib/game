import { irradiance } from "./irradiance.js";
import { directionalTile } from "./directional.js";
import { withIron } from "./curtain.js";

function basis(stamp,frame,lights){
  const {matrix:m,dest:[dx,dy,w,h]}=stamp;
  const [sx,sy]=frame.scale;
  const u=[m.a/sx,m.b/sy],v=[m.c/sx,m.d/sy];
  const ul=Math.hypot(...u),vl=Math.hypot(...v);
  const x=(frame.area[0]+m.e)/sx+u[0]*(dx+w/2)+v[0]*(dy+h/2);
  const y=(frame.area[1]+m.f)/sy+u[1]*(dx+w/2)+v[1]*(dy+h/2);
  const [right,down,front]=irradiance(x,y,lights);
  const a=(right*u[0]+down*u[1])/ul,b=(right*v[0]+down*v[1])/vl;
  return {size:[Math.max(1,w*ul),Math.max(1,h*vl)],a,b,front};
}

function print(ctx,image,stamp){
  const part=stamp.tile.source;
  if(part)ctx.drawImage(image,...part,...stamp.dest);
  else ctx.drawImage(image,...stamp.dest);
}
function expose(ctx,stamp,frame,lights){
  const {a,b,front,size}=basis(stamp,frame,lights),paper=directionalTile(stamp.tile,size);
  const axes=[[a>0?"east":"west",Math.abs(a)],[b>0?"south":"north",Math.abs(b)],["front",front]];
  ctx.setTransform(stamp.matrix);
  ctx.globalAlpha=1;ctx.globalCompositeOperation="source-over";
  print(ctx,paper.flat,stamp);
  // Sequential source-atop weights give the linear sum of the signed
  // derivatives. Neutral grey leaves the original ink unchanged.
  let total=Math.max(0,1-Math.abs(a)-Math.abs(b)-front);
  ctx.globalCompositeOperation="source-atop";
  for(const [side,strength] of axes){
    if(strength<.012)continue;
    total+=strength;
    ctx.globalAlpha=strength/total;
    print(ctx,paper[side],stamp);
  }
}
export function illuminateStamp(ctx,stamp,frame){
  withIron(ctx,frame,lights=>expose(ctx,stamp,frame,lights));
}
