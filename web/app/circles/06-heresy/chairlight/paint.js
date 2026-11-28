import { oval,stroke } from "../../../cast/company/drawing.js";
import { polygon } from "../../../cast/upstage-company/hands.js";
import { bookClerk,knuckles,railMan } from "./people.js";
const floor=[[405,423],[507,486],[641,486],[726,423]];
function stair(c){
  const shadow=c.createLinearGradient(0,423,0,491);
  shadow.addColorStop(0,"#302425");shadow.addColorStop(.75,"#191619");shadow.addColorStop(1,"#3d2d2b");
  polygon(c,floor,shadow,"#9d795d");
  for(const [a,b] of [[floor[0],floor[1]],[floor[2],floor[3]]]){
    for(let i=0;i<8;i++){
      const x=a[0]+(b[0]-a[0])*i/8,y=a[1]+(b[1]-a[1])*i/8;
      stroke(c,[[x,y],[x+(b[0]-a[0])/8,y]],"#aa8565",1.4);
      stroke(c,[[x,y+2],[x+7,y+2]],"#514238",1.1);
    }
  }
  stroke(c,[[507,485],[640,485]],"#bf9f79",2.5);
  for(const [x,y] of [[452,452],[603,482],[681,455]]){
    stroke(c,[[x-8,425],[x,432],[x+1,y]],"#584038",3.2);
    stroke(c,[[x-8,424],[x+.8,431]],"#87654a",1.1);
    oval(c,x,432,1.5,1.5,"#a4835d");
  }
  for(const x of [376,755]){
    stroke(c,[[x,423],[x-1,402]],"#645448",3.6);
    stroke(c,[[x-4,400],[x+4,404]],"#c3aa7c",3);
  }
}
function mechanism(c,s){
  const x=s.oakX,top=s.oakTop;
  stroke(c,[[s.seatX,394+s.load*.35],[s.seatX,409],[x-10,409],[x-10,304],[x+3,304],[x+3,top]],"#9c8468",1.45);
  for(const [px,py] of [[s.seatX,409],[x-10,409],[x-10,304],[x+3,304]])oval(c,px,py,2.6,2.6,"#886f55");
  polygon(c,[[x-5,top],[x+9,top-1],[x+9,s.oakBase],[x-5,s.oakBase+1]],"#6f4e3c","#ba9270");
  for(const offset of [3,10,16])stroke(c,[[x-2,top+offset],[x+6,top+offset-1]],"#97755a",1.1);
  stroke(c,[[s.seatX-14,390+s.load*.35],[s.seatX+14,390+s.load*.35]],"#7e5945",4);
  stroke(c,[[s.seatX,372],[s.seatX+15,367]],"#bb9670",3.2);
  if(!s.sworn)return;
  stroke(c,[[633,406],[690,398]],"#594433",4.1);
  const shoe=642+39*s.shoe;
  polygon(c,[[shoe-9,408],[shoe-6,400],[shoe+10,399],[shoe+4,404]],"#ad8761","#d2b385");
}
function bearing(c,p){
  stroke(c,[[p.x,p.y+9],[p.x,p.y+4]],"#a08b65",2);
  oval(c,p.x,p.y,6.4,4.8,"#b09972");oval(c,p.x+.5,p.y-.3,3.6,2.5,"#382c2b");
}
function viewingGlass(c,s,p){
  const {x,y}=p;
  stroke(c,[[x-10,485],[x-6,y+13],[x,y+8]],"#614e3b",3);
  stroke(c,[[x-4.5,y+12],[x+.5,y+8]],"#bf9f79",1.1);
  oval(c,x,y,18,10.6,"#846e53");oval(c,x,y,15.5,8.7,"#292626");
  c.save();c.beginPath();c.ellipse(x,y,15.1,8.35,0,0,2*Math.PI);c.clip();
  stroke(c,[[x-17,y+4],[x+17,y+4]],"#9a8270",3.2);
  knuckles(c,x-.5,y+2.1,1.45,s.lampClear);
  const ray=s.intercept;
  if(ray>0){
    const gain=(s.handX-s.eyeX)/(s.oakX-s.eyeX);
    const from=y+(s.oakTop-ray)*gain,to=y+(s.oakBase-ray)*gain;
    polygon(c,[[x-18,from],[x+18,from-1],[x+18,to],[x-18,to+1]],"#6b4937","#a68160");
    stroke(c,[[x-17,from+5],[x+15,from+4]],"#8f6b50",1.4);
  }
  c.restore();
  stroke(c,[[x-11,y-7],[x-4,y-8]],"#c8b499",1);
}
export function drawChairCourt(c,room){
  const s=room.chairlight;if(!s?.phase||!room.started)return;
  stair(c);stroke(c,[[630,393],[686,393]],"#705140",4);
  railMan(c,s,room.reducedMotion?0:room.time??0);
  mechanism(c,s);bookClerk(c,s);
  for(const p of room.props){
    if(p.kind===3002&&p.visible)bearing(c,p);
    if(p.kind===3003&&p.visible)viewingGlass(c,s,p);
  }
}
