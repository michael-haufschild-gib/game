import { oval,stroke } from "../../../cast/company/drawing.js";
import { polygon } from "../../../cast/upstage-company/hands.js";
import { styxLip } from "./opening.js";
import { bodies,arms } from "./people.js";
import { livingPose,waterAt } from "./witness.js";

function clip(c,points){
  c.beginPath();c.moveTo(...points[0]);
  for(const p of points.slice(1))c.lineTo(...p);
  c.closePath();c.clip();
}
function hood(c){
  polygon(c,[[426,388],[435,385],[440,378],[447,375],[471,375],[480,381],[496,386],
    [497,390],[478,386],[470,379],[449,379],[441,384],[436,390]],"#635442","#aa9470");
  stroke(c,[[426,389],[437,390],[443,384],[449,379],[470,379]],"#c4b393",.95);
  polygon(c,[[443,381],[447,379],[452,380],[452,387.5],[449,388.4],[445,386]],"#766b56","#ad9f81");
  stroke(c,[[448,387.6],[451,387.5]],"#c5b596",1.05);
  stroke(c,[[428,389],[425,413],[426,443]],"#665a48",3.7);
  stroke(c,[[497,389],[501,413],[500,444]],"#625748",3.7);
  for(const x of [433,443,472,493])oval(c,x,385-Math.max(0,8-Math.abs(x-458)/2),1.1,.87,"#b8ab8c");
}
function bubbles(c,p,time){
  const dry=p.old>p.next?p.woman:p.man;
  for(let i=0;i<3;i++){
    const turn=(i/3+time*.42)%1;
    const x=dry[0]+3.4*Math.sin(turn*4.8+i),y=dry[1]+.5-turn*10;
    if(y<=waterAt(p,x)+.65)continue;
    c.beginPath();c.ellipse(x,y,1.2+turn*.8,1+turn*.49,0,0,Math.PI*2);
    c.lineWidth=.72;c.strokeStyle="rgba(209,204,156,.78)";c.stroke();
  }
}
function surface(c,p){
  const {water}=p;
  // The near film cuts exactly through a lip on the actual sampled free surface.
  const ink=c.createLinearGradient(0,water,0,water+45);
  ink.addColorStop(0,"rgba(58,74,56,.13)");
  ink.addColorStop(.5,"rgba(49,62,48,.32)");ink.addColorStop(1,"rgba(30,40,34,.56)");
  const edge=[423,443,463,483,503].map(x=>[x,waterAt(p,x)]);
  polygon(c,[...edge,[503,443],[423,443]],ink);
  for(const x of [426,440,477,492])stroke(c,[[x,waterAt(p,x)],[x+3,waterAt(p,x+3)-.4],
    [x+8.1,waterAt(p,x+8)+.1]],"#aaa784",.74);
}
function doorway(c,room){
  if(room.scene===34){
    clip(c,styxLip(34));
    c.translate(720,364);c.scale(.90,.90);c.translate(-417,-372);
  }else{
    c.beginPath();c.rect(422,368,83,82);c.clip();
  }
}
export function styxFigures(c,room){
  if(!room.styx)return;
  const time=room.reducedMotion?0:room.time??0;
  const p=livingPose(room.styx,time);
  c.save();doorway(c,room);
  hood(c);bodies(c,p,time);arms(c,p,time);surface(c,p);bubbles(c,p,time);
  c.restore();
}
