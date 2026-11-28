import { admitDaylight } from "./transmission.js";

function mark(ctx,y,angle,w,engaged){
  ctx.save();ctx.translate(0,y);ctx.rotate(angle);
  const g=ctx.createLinearGradient(0,-2,0,4);
  g.addColorStop(0,engaged?"#a79878":"#cab586");g.addColorStop(.34,"#917955");
  g.addColorStop(.76,"#49413a");g.addColorStop(1,"#302c27");
  ctx.fillStyle=g;ctx.fillRect(-w,-1,w*2,engaged?3.2:4.6);
  ctx.strokeStyle="#3e342b";ctx.lineWidth=.7;
  for(let x=-w+4;x<w-2;x+=7){
    ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+1.5,1.7);ctx.stroke();
  }
  ctx.restore();
}

export function lightKerb(ctx,room){
  const s=room.morning;
  if(!s)return;
  for(const [i,dx] of s.treads.entries()){
    const local=s.seam+dx;
    if(local<0 || local>=960)continue;
    const world=room.origin+local;
    const r=room.terrain.find(v=>v.kind<3 && world>=v.left && world<v.right);
    if(!r)continue;
    const grade=(r.y1-r.y0)/(r.right-r.left),y=r.y0+(world-r.left)*grade;
    ctx.save();ctx.translate(local,0);mark(ctx,y,Math.atan(grade),s.radius,i<s.notch);ctx.restore();
  }
  admitDaylight(ctx,room);
}
