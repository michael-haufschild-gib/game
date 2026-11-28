import { stroke,oval } from "../../../scenery/kit/material.js";
import { folioPeering } from "./acting.js";
import { bottomMarks,limeRing } from "./state.js";

export function fragment(ctx,i,x,y,size,ink){
  ctx.save();ctx.translate(x,y);
  ctx.font=`italic ${size}px Georgia,serif`;
  ctx.textAlign="center";ctx.fillStyle=ink;
  if(i===0){
    ctx.fillText("ALL CLEAR",0,0,size*4.8);
    stroke(ctx,[[size*2.52,-size*.63],[size*2.75,-size*.78],[size*2.93,-size*.57],[size*2.66,-size*.28]],ink,size*.105);
    oval(ctx,size*2.64,-size*.07,size*.085,size*.085,ink);
  }else{
    ctx.fillText("Wa",0,0);
    stroke(ctx,[[-size,-size*.08],[-size*.15,-size*.34],[size*.81,-size*.67]],ink,size*.14);
  }
  ctx.restore();
}

function pin(ctx,i,x,y,colour){
  const n=i?1:-1;
  stroke(ctx,[[x-3,y+n*1.3],[x,y],[x+2.4,y-n*1.5]],colour,1.35);
  if(!i)oval(ctx,x+2.7,y+2,1,1,colour);
}
export function jarWriting(ctx,s,images){
  const f=s.waterfolio;if(!f)return;
  for(const [i,[x,bed]] of bottomMarks.entries()){
    const chip=f.witness[i].x,hand=i?1:-1;
    stroke(ctx,[[chip-2.4,limeRing-2.5*hand],[chip,limeRing],[chip+2,limeRing-2*hand]],"#e2cba5",1.2);
    pin(ctx,i,x,bed,"#2d342d");
    const image=images[i];
    if(!image)continue;
    if(bed-image.y>.48)pin(ctx,i,image.inkX,image.y,"#e2ca9e");
    if(folioPeering(s)>.6){
      stroke(ctx,[[s.props[2].x,s.props[2].y],[image.x,image.surfaceY],[x,bed]],i?"rgba(214,183,130,.65)":"rgba(219,216,164,.62)",.95);
    }
  }
}
function broadside(ctx) {
  stroke(ctx,[[540,300],[551,246],[687,244],[701,298]],"#604a38",4.6);
  stroke(ctx,[[535,248],[546,229],[546,195]],"#3e332c",6.3);
  ctx.beginPath();ctx.moveTo(540,182);ctx.lineTo(706,179);ctx.lineTo(702,249);
  ctx.lineTo(623,253);ctx.lineTo(537,249);ctx.closePath();
  ctx.fillStyle="#483d34";ctx.fill();ctx.strokeStyle="#ad8d62";ctx.lineWidth=2;ctx.stroke();
  ctx.fillStyle="#a89573";ctx.fillRect(546,189,147,51);
  stroke(ctx,[[550,214],[685,214]],"#786b54",.7);
  stroke(ctx,[[550,235],[685,234]],"#76664e",.7);
}
function windowLine(ctx,s,i,atEye,img){
  const f=s.waterfolio,ref=f.witness[i];
  if(img){
    const y=(i?237:215)-(bottomMarks[i][1]-img.y)*.68;
    ctx.save();ctx.beginPath();ctx.rect(553,i?215:189,126,i?24:26);ctx.clip();
    ctx.globalAlpha=atEye ? .98 : .42;
    fragment(ctx,i,621+(ref.x-img.x)*2.7,y,15,atEye?"#302522":"#554e3f");ctx.restore();
  }
  const cut=(i?237:215)-(bottomMarks[i][1]-ref.y)*.68;
  pin(ctx,i,688,cut,"#deb779");
  if(f.wetWitness){
    stroke(ctx,[[679,cut],[685,cut-1],[689,cut]],"#502f22",2);
    oval(ctx,690,cut-1,2.4,2.4,"#c79c65");
  }
}
export function readingGlass(ctx,s,images){
  if(!s.waterfolio)return;
  broadside(ctx);
  const atEye=folioPeering(s)>.6;
  for(const i of [0,1])windowLine(ctx,s,i,atEye,images[i]);
}

export function joinedLeaf(ctx,s){
  if(!s.complete)return;
  const [a,b]=s.props.slice(3,5);
  ctx.save();ctx.beginPath();ctx.moveTo(527,330);ctx.lineTo(680,331);ctx.lineTo(679,396);
  ctx.lineTo(528,399);ctx.closePath();ctx.fillStyle="rgba(153,159,136,.21)";ctx.fill();
  ctx.strokeStyle="#a99777";ctx.lineWidth=1.8;ctx.stroke();
  for(const p of [a,b]){
    const i=p.id-3,width=i?35:68;
    ctx.fillStyle="#b29a78";ctx.fillRect(p.x-width/2,p.y-9,width,15);
    fragment(ctx,i,p.x-1,p.y+3,11.5,"#382820");
    oval(ctx,p.x+width/2+1,p.y-6,1.7,2.2,"#b68b52");
  }
  stroke(ctx,[[529,337],[541,332],[550,332]],"rgba(234,229,195,.55)",1.2);ctx.restore();
}
