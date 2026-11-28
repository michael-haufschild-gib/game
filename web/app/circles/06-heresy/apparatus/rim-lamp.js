import { practical } from "../../../engine/wicks.js";
import { theatreLamp } from "../../../scenery/fittings/footlight.js";
import { oval,rivet,stroke } from "../../../scenery/kit/material.js";
import { archiveSkin } from "./outlines.js";

const linen=new Path2D(archiveSkin.svg);
function outlet(lamp,lip,opening){
  const x=lamp.x-1,y=lamp.y-1;
  return {x,y,radius:210,power:1.35*opening,tint:.90,heat:0,width:4.8,height:7.75*opening,
    slope:(lip.x-x)/(lip.y-y),spread:.032+.14*opening};
}
export function receivingCloth(c,lamp,lip,cloth,opening){
  const ray=outlet(lamp,lip,opening),dx=cloth.x-ray.x;
  if(opening<=0 || dx<=0)return;
  const dy=dx/ray.slope,d=Math.hypot(dx,dy),nx=-dy/d,ny=dx/d;
  const centre=ray.y+dy-cloth.y;
  const width=ray.height+ray.width*Math.abs(nx)+3+d*ray.spread;
  if(Math.abs(centre)>width+30)return;
  const energy=ray.power/(1+3*d*d/ray.radius**2),alpha=1-Math.exp(-3.3*energy);
  c.save();c.translate(cloth.x,cloth.y);c.clip(linen);
  const wash=c.createLinearGradient(-width*nx,centre-width*ny,width*nx,centre+width*ny);
  for(const [at,gain] of [[0,0],[.25,.35],[.5,1],[.75,.35],[1,0]]){
    wash.addColorStop(at,`rgba(255,234,192,${alpha*gain})`);
  }
  c.fillStyle=wash;c.fillRect(-24,-24,48,48);c.restore();
}

function leaves(c,opening){
  const x=15,y=-15,gap=7.75*opening;
  c.save();c.beginPath();c.ellipse(x-.5,y,6.4,8.7,0,0,Math.PI*2);c.clip();
  c.fillStyle="#322e2c";
  c.fillRect(x-6,y-9,12,9-gap);c.fillRect(x-6,y+gap,12,9-gap);
  stroke(c,[[x-5,y-gap-.45],[x+5,y-gap-.45]],"#766a56",.95);
  stroke(c,[[x-5,y+gap+.45],[x+5,y+gap+.45]],"#584a40",.9);
  c.restore();
  // Two slits in the service cheek give a view of the flame below the slides.
  for(const px of [5.6,8.1]){
    stroke(c,[[px,-12],[px-.6,-8]],"#39302b",2.2);
    stroke(c,[[px,-11.4],[px-.4,-8.9]],"#c3854d",.95);
  }
}
export function shutterDrive(c,shutter,lamp){
  const end=lamp.x-11,anchor=376;
  stroke(c,[[shutter.x+5,shutter.y+4],[anchor,259]],"#ae9270",1.6);
  // A flexible outer casing allows the lamp to travel on its own rail.
  c.beginPath();c.moveTo(anchor,259);
  c.bezierCurveTo(anchor+21,278,end+22,286,end,298);
  c.lineTo(end,306);c.lineWidth=3.9;c.strokeStyle="#4b4036";c.stroke();
  c.lineWidth=1.35;c.strokeStyle="#a68a64";c.stroke();
  for(const [x,y] of [[anchor,259],[end,303]])rivet(c,x,y,2.4);
}
export function rimLamp(c,room,lamp,lip,texture){
  const opening=room.feederDepth,ray=outlet(lamp,lip,opening);
  c.save();c.translate(lamp.x-16,lamp.y+14);
  theatreLamp(c,room,lamp,texture,opening,(ctx,x,y)=>{
    // Both contributions come from this wick. The vent leaks heat under
    // blackout; the receiving linen sees the separately gated front slit.
    practical(ctx,x,y,{radius:39,power:.115,tint:1,heat:1});
    if(ray.power>0)practical(ctx,x,y,ray);
  });
  leaves(c,opening);oval(c,6,-6,.85,.55,"#a7805e");
  c.restore();
}
