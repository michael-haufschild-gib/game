import { fluxAt } from "../../lighting/projection.js";

const aspect=1.44;
const ambient=[.44,.48,.52];
const empty=[1,1,0,0];

export function writeMist(buffer,offset,mist,base){
  if(!mist?.length){buffer.set(empty,offset);return;}
  let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity;
  let slot=offset+4;
  for(const {x,y,radius,depth} of mist){
    const cx=x-base,width=radius*aspect;
    left=Math.min(left,cx-width);right=Math.max(right,cx+width);
    top=Math.min(top,y-radius);bottom=Math.max(bottom,y+radius);
    buffer.set([cx,y,radius,depth],slot);slot+=4;
  }
  buffer.set([left,top,right,bottom],offset);
  // A zero radius terminates the shader loop after the last occupied entry.
  if(mist.length<12)buffer[slot+2]=0;
}

function scattered(x,y,sources){
  const rgb=[...ambient];
  for(const {lamp,shape,flame} of sources){
    const energy=fluxAt(x,y,lamp,shape);
    rgb[0]+=(.34+.17*flame)*energy;
    rgb[1]+=.38*energy;
    rgb[2]+=(.41-.17*flame)*energy;
  }
  return rgb.map(c=>Math.round(Math.min(1,c)*255)).join(",");
}

export function drawMist(ctx,mist,base,sources){
  if(!mist?.length)return;
  for(const p of mist){
    if(p.depth<.001)continue;
    const x=p.x-base,reach=p.radius,colour=scattered(x,p.y,sources);
    ctx.save();ctx.translate(x,p.y);ctx.scale(aspect,1);
    const g=ctx.createRadialGradient(0,0,0,0,0,reach);
    for(const r of [0,.25,.5,.75,1]){
      const fraction=(1-r*r)**3;
      const alpha=-Math.expm1(-p.depth*fraction);
      g.addColorStop(r,`rgba(${colour},${alpha})`);
    }
    ctx.fillStyle=g;ctx.fillRect(-reach,-reach,reach*2,reach*2);ctx.restore();
  }
}
