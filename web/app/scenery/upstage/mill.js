import { rawToWorldY } from "../plates/registration.js";
import { imageStock } from "../plates/image-stock.js";
import { houseURL } from "../../boot/paths.js";

const mills=[
  {x:225,y:296,radius:53,oblique:.81,tone:.73,hub:[.486,.497],blades:12,sign:1,
    opening:[[161,234],[258,223],[302,287],[327,350],[322,389],[275,393],[220,366],[188,335],[166,300]]},
  {x:770,y:344,radius:39,oblique:.71,tone:.63,hub:[.497,.497],blades:8,sign:-1,
    opening:[[704,284],[783,277],[805,300],[795,337],[770,364],[762,394],[714,401],[692,394]]},
];
async function sheet() {
  const image=new Image();
  image.src=houseURL("assets/props/mill-wheels.webp");
  await image.decode();return image;
}
function aperture(ctx,head) {
  ctx.beginPath();
  for(const [i,[x,y]] of head.opening.entries()) {
    const height=rawToWorldY(29,x,y);
    if(i===0)ctx.moveTo(x,height);else ctx.lineTo(x,height);
  }
  ctx.closePath();ctx.clip();
}

function head(ctx,image,i,angle) {
  const h=mills[i],y=rawToWorldY(29,h.x,h.y);
  const sy=(rawToWorldY(29,h.x,h.y+h.radius)-y)/h.radius;
  const size=2*h.radius,w=image.width/2;
  ctx.save();aperture(ctx,h);
  ctx.translate(h.x,y);ctx.scale(h.oblique,sy);ctx.rotate(h.sign*angle);
  ctx.globalAlpha=h.tone;
  ctx.drawImage(image,i*w,0,w,image.height,-size*h.hub[0],-size*h.hub[1],size,size);
  ctx.restore();
}

function shed(drops,h,omega,bucket) {
  if(omega<.04)return;
  const lip=.94*h.radius;
  for(const f of [-.65,.27,.79]) {
    drops.push({x:h.x+h.sign*(lip*.78+f*2)*h.oblique,y:h.y+lip*.63,
      vx:h.sign*(omega*16+f*2.4),vy:omega*23+bucket%3+f,age:0,
      end:Math.min(405,h.y+h.radius+24+f*6)});
  }
}
function drawDrops(ctx,drops,dt) {
  ctx.lineWidth=.78;
  for(const d of drops) {
    d.age+=dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.vy+=232*dt;
    const y=rawToWorldY(29,d.x,d.y);
    ctx.strokeStyle="rgba(195,195,169,"+Math.max(0,.57-d.age*.24)+")";
    ctx.beginPath();ctx.moveTo(d.x,y);
    ctx.lineTo(d.x-d.vx*.017,y-Math.max(1,d.vy*.018));ctx.stroke();
  }
  return drops.filter(d=>d.y<d.end && d.age<1.1);
}

export function millCompany() {
  const stock=imageStock(sheet);
  let previous=[],drops=[],lastTime=-100;
  return (ctx,room)=>{
    const image=stock.get("mills");
    if(!image){stock.request("mills");return;}
    const dt=Math.max(0,Math.min(.1,room.time-lastTime));
    if(room.time-lastTime>.35 || room.time<lastTime){previous=[];drops=[];}
    lastTime=room.time;
    for(const [i,h] of mills.entries()) {
      const angle=room.props[i+2].angle,omega=i===0?room.shadowX:room.targetX;
      const blade=Math.floor(angle*h.blades/(Math.PI*2));
      if(previous[i]!==undefined && previous[i]!==blade && !room.reducedMotion)shed(drops,h,omega,blade);
      previous[i]=blade;
      head(ctx,image,i,angle);
    }
    drops=drawDrops(ctx,drops,dt);
  };
}
