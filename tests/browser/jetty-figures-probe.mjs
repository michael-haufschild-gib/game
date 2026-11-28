import { riverSong } from "../../web/app/cast/upstage-company/banks.js";
function bank(throats){
  const c=document.createElement("canvas");c.width=320;c.height=101;
  const ctx=c.getContext("2d");ctx.translate(117,88);
  riverSong(ctx,{beat:2,reduced:true,time:0},{jettySong:{throats}});
  return ctx.getImageData(0,0,c.width,c.height).data;
}
export function dryLimbs(){
  const a=bank({washer:0,caulker:0}),b=bank({washer:.96,caulker:.87});
  const totals=[0,0];
  for(let i=0;i<a.length;i+=4){
    const x=Math.floor(i/4)%320;
    if(Math.abs(a[i]-b[i])+Math.abs(a[i+3]-b[i+3])>30)totals[Number(x>160)]++;
  }
  return totals;
}
