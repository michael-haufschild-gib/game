import { joint } from "../../../cast/company/gait.js";
import { cut } from "../../../cast/shades/paper.js";

// Elbow and fingertips measured on the original 1536-wide wedding photograph.
const open={root:[-1.3,-24],source:[[1090,179],[1203,474],[930,822]],scale:.033,
  upper:[906,137,350,345],lower:[906,468,350,363]};
const closed={root:[2.5,-25],source:[[1378,148],[1448,432],[1454,820]],scale:.033,
  upper:[1300,111,203,329],lower:[1300,424,210,422]};
const length=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);

function fingers(ctx){
  // The loose corner begins between the thumb and the two curled fingers.
  // Keep their photographed tips when the paper behind them leaves this crop.
  ctx.beginPath();ctx.moveTo(1298,420);ctx.lineTo(1512,420);ctx.lineTo(1512,790);
  for(const p of [[1491,795],[1482,822],[1467,838],[1464,824],[1453,840],[1444,838],
    [1448,812],[1435,824],[1423,820],[1418,800],[1298,795]])ctx.lineTo(...p);
  ctx.closePath();ctx.clip();
}

function bone(ctx,art,part,ends,pose,hand){
  const [a,b]=ends,[start,end]=pose;
  const rotation=Math.atan2(end[1]-start[1],end[0]-start[0])-Math.atan2(b[1]-a[1],b[0]-a[0]);
  const scale=length(start,end)/length(a,b);
  ctx.save();ctx.translate(...start);ctx.rotate(rotation);ctx.scale(scale,scale);ctx.translate(-a[0],-a[1]);
  if(hand)fingers(ctx);
  cut(ctx,art,1536,part,part);
  ctx.restore();
}

export function sleeve(ctx,art,near,tip){
  const spec=near?open:closed;
  const [a,b,c]=spec.source;
  const elbow=joint(spec.root,tip,length(a,b)*spec.scale,length(b,c)*spec.scale,1);
  bone(ctx,art,spec.upper,[a,b],[spec.root,elbow],false);
  bone(ctx,art,spec.lower,[b,c],[elbow,tip],!near);
}
