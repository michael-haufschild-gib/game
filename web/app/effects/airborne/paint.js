import { Matter } from "./matter.js";

const colours={dust:"#b4a593",lint:"#d0b6a0",flour:"#d4c5aa",ash:"#c5b8ab",frost:"#bfccd0",
  rain:"#a8b4ad",bead:"#b7bec0",ring:"#c4c7b4",steam:"#c8bbaa",coal:"#bd8055",cinder:"#ffbe68"};
function mark(ctx,p){
  const x=p.x,y=p.y;
  if(p.kind==="ring"){
    const size=.7+3.2*p.age/p.life;
    ctx.moveTo(x-size,y);ctx.quadraticCurveTo(x,y-1.8,x+size,y);return;
  }
  if(p.kind==="steam"){
    ctx.moveTo(x-1,y+1);ctx.bezierCurveTo(x-3,y-1,x+2,y-2,x,y-4);return;
  }
  if(p.kind==="rain"){
    ctx.moveTo(x,y);ctx.lineTo(x-p.vx*.023,y-p.vy*.025-.6);return;
  }
  if(p.kind==="cinder" && p.heat>.12){
    ctx.moveTo(x,y);ctx.lineTo(x-p.vx*.026+.2,y-p.vy*.033);return;
  }
  const rest=Boolean(p.anchor),bend=rest?.45:Math.sin(p.seed+p.age*2);
  const width=p.kind==="lint"?2.7:1.15;
  ctx.moveTo(x-width,y-bend*.7);ctx.quadraticCurveTo(x,y-1,x+width,y+bend*.85);
}
export function paintMatter(ctx,pieces,base){
  ctx.save();ctx.translate(-base,0);ctx.lineCap="round";
  for(const p of pieces){
    const fade=Math.min(1,(p.life-p.age)*3.7);
    const ember=p.kind==="cinder" || p.kind==="coal";
    ctx.strokeStyle=ember && p.heat<.12?"#937d65":colours[p.kind];
    ctx.globalAlpha=(ember?.90:.68)*Math.max(0,fade);
    ctx.lineWidth=p.kind==="rain"?.9:1.10;
    ctx.beginPath();mark(ctx,p);ctx.stroke();
  }
  ctx.restore();
}
export function houseAir(wasm){
  const matter=new Matter(wasm);
  return (ctx,state,view)=>{
    matter.update(state,view);
    paintMatter(ctx,matter.particles,view.center-480);
  };
}
