import { castSheet } from "../../../cast/shades/paper.js";
import { insideArches } from "./survey.js";
import { callers } from "./people.js";

function shower(c,drops,near){
  c.beginPath();
  for(let i=0;i<drops.length;i+=4){
    const shape=Math.floor(drops[i+3]),depth=(drops[i+3]-shape)*2;
    if((depth>=.48)!==near)continue;
    const x=drops[i],y=drops[i+1],tail=drops[i+2];
    if(shape===3){
      const radius=.4+(1-tail/.24)*1.65;
      c.moveTo(x-radius,y);c.quadraticCurveTo(x,y-.45,x+radius,y);
    }else if(shape===4){
      c.moveTo(x-.35,y);c.lineTo(x+.55,y-.18);
    }else{
      c.moveTo(x,y);c.lineTo(x+(shape===2?-.55:.32),y-tail);
    }
  }
  c.strokeStyle=near?"rgba(213,216,200,.63)":"rgba(188,195,184,.38)";
  c.lineWidth=near?.74:.52;c.lineCap="round";c.stroke();
}

export function underSecondHelping(c,room){
  if(!room.rainBank || !room.rainCompany)return;
  const art=castSheet("the-caller-and-his-neighbour");
  c.save();insideArches(c);c.translate(room.rainBank[0],room.rainBank[1]);
  const {stones,joints}=room.rainCompany;
  if(!room.reducedMotion)shower(c,stones,false);
  if(art)callers(c,art,joints);
  if(!room.reducedMotion)shower(c,stones,true);
  c.restore();
}
