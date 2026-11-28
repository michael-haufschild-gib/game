import { clipOpening } from "../../../cast/shades/gulf.js";
import { jamb } from "./opening.js";
import { courtyard,yardPrint } from "./fountain.js";

const leaf=jamb.height/3,edge=2.15;

function endgrain(ctx,y,height){
  if(height<.12)return;
  const g=ctx.createLinearGradient(0,y,0,y+height);
  g.addColorStop(0,"#c2a57b");g.addColorStop(.20,"#7b6047");
  g.addColorStop(.42,"#493a31");g.addColorStop(1,"#27252b");
  ctx.fillStyle=g;ctx.fillRect(jamb.left,y,jamb.width,height);
}

function printFace(ctx,image,index,{side,height,y},s,yard){
  const {left,width}=jamb;
  const portion=image.height/3,front=side>=0;
  const source=(front?2-index:index)*portion;
  ctx.save();
  if(front){ctx.translate(2*left+width,2*y+height);ctx.scale(-1,-1);}
  ctx.drawImage(image,0,source,image.width,portion,left,y,width,height);
  if(!front && yard && index>0){
    ctx.save();ctx.beginPath();ctx.rect(left,y,width,height);ctx.clip();
    ctx.translate(0,y);ctx.scale(1,height/leaf);ctx.translate(0,-jamb.top-index*leaf);
    courtyard(ctx,yard);ctx.restore();
  }
  const shade=(1-Math.abs(side))*.50;
  if(shade>.01){ctx.fillStyle="rgba(30,28,35,"+shade+")";ctx.fillRect(left,y,width,height);}
  ctx.restore();
  const thickness=2*edge*Math.sin(s.angle);
  const top=front?y+height:y-thickness;
  endgrain(ctx,top,thickness);
}

function leafAt(ctx,i,s,warm,cold,yard){
  const side=Math.cos(s.angle),h=(leaf-.85)*Math.abs(side);
  const axis=jamb.top+(i+.5)*leaf,y=axis-h/2;
  const turn=Math.sin(s.angle);
  if(turn>.015){
    const offset=5+turn*8;
    ctx.fillStyle="rgba(43,35,44,"+(.16+.23*turn)+")";
    ctx.fillRect(jamb.left+offset,y+offset,jamb.width,h+edge*turn);
  }
  if(h>.16)printFace(ctx,side>=0?cold:warm,i,{side,height:h,y},s,yard);
  else endgrain(ctx,axis-edge,2*edge);
}

function bearings(ctx,s){
  const {left,width,top}=jamb;
  const cord=ctx.createLinearGradient(left,0,left+4,0);
  cord.addColorStop(0,"#40332e");cord.addColorStop(.45,"#ab9474");cord.addColorStop(1,"#483c35");
  ctx.fillStyle=cord;ctx.fillRect(left+1,top,2.8,jamb.height+9);
  for(let i=0;i<3;i++){
    const y=top+(i+.5)*leaf;
    for(const x of [left+7,left+width-7]){
      ctx.fillStyle="#493e35";ctx.beginPath();ctx.ellipse(x,y,6,4.1,0,0,2*Math.PI);ctx.fill();
      ctx.strokeStyle="#ae9b7e";ctx.lineWidth=1;ctx.beginPath();
      ctx.moveTo(x-3*Math.cos(s.angle),y-2*Math.sin(s.angle));
      ctx.lineTo(x+3*Math.cos(s.angle),y+2*Math.sin(s.angle));ctx.stroke();
    }
  }
}

export function turnLeaves(ctx,room){
  const mouth=room.recess,s=room.morning;
  if(!s || !mouth)return;
  const cold=mouth.cold;
  ctx.save();clipOpening(ctx,mouth);ctx.translate(s.seam,0);
  const time=room.reducedMotion?0:room.time;
  const yard=room.scene===62 && s.angle>.002?yardPrint(s,time):null;
  if(Math.sin(s.angle)>.007)courtyard(ctx,yard);
  for(let i=0;i<3;i++)leafAt(ctx,i,s,mouth.art,cold,yard);
  bearings(ctx,s);ctx.restore();
}
