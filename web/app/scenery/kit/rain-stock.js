import { propPicture } from "../plates/prop-picture.js";

let hemp;
function ropeStock(ctx,art){
  if(hemp)return hemp;
  const tile=document.createElement("canvas");tile.width=104;tile.height=24;
  const c=tile.getContext("2d"),row=art.height/3;
  c.drawImage(art,0,row*2,art.width,row,0,0,tile.width,tile.height);
  hemp=ctx.createPattern(tile,"repeat");
  hemp.setTransform(new DOMMatrix().scale(4.6/tile.width,1/tile.height));
  return hemp;
}

// Carry the lay over each bend, so a clew threaded round an eye still looks
// like one cord. The rim underneath joins all the short runs at the corners.
export function layHemp(ctx,points,thickness){
  const art=propPicture("the-two-rain-gutters");
  if(!art)return false;
  const lay=ropeStock(ctx,art);
  let distance=0;
  for(let i=1;i<points.length;i++){
    const [x,y]=points[i-1],vx=points[i][0]-x,vy=points[i][1]-y;
    const length=Math.hypot(vx,vy);
    if(length<.001)continue;
    ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(vy,vx));ctx.scale(thickness,thickness);
    ctx.translate(-distance,-.5);ctx.fillStyle=lay;ctx.fillRect(distance,0,length/thickness,1);ctx.restore();
    distance=(distance+length/thickness)%4.6;
  }
  return true;
}

// Register the stitched hem (or the struck zinc curl) continuously along
// the upper edge. Patches stay on their own side when the gutter tilts.
export function gutterFacing(ctx,edges,profile,metal){
  const art=propPicture("the-two-rain-gutters");
  if(!art)return false;
  const within=edges.at(-1)[0]-edges[0][0],band=art.height/3;
  const fromEdge=x=>art.width*(x-edges[0][0])/within;
  ctx.save();ctx.clip(profile);
  for(let i=1;i<edges.length;i++){
    const [x,y,depth]=edges[i-1],[next,low,endDepth]=edges[i],length=next-x;
    ctx.save();ctx.translate(x,y);ctx.transform(1,(low-y)/length,0,1,0,0);
    const u=fromEdge(x),w=fromEdge(next)-u;
    ctx.drawImage(art,u,metal?band:0,w,band,-.1,0,length+.2,Math.max(depth,endDepth));
    ctx.restore();
  }
  ctx.restore();
  return true;
}
