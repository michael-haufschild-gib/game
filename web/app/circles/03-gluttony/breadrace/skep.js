import { oval,stroke } from "../../../cast/company/drawing.js";
import { tradeCut } from "./labels.js";

const from=[559,349],to=[203,383];
export function skepAt(r){return from.map((v,i)=>v+(to[i]-v)*r.travel);}
function basket(c,at,load){
  const [x,y]=at;c.save();c.translate(x,y);
  oval(c,0,0,3.1,3.1,"#392e22");oval(c,0,-.2,1.4,1.4,"#b7a176");
  stroke(c,[[-2,2],[-8,12],[8,12],[2,2]],"#8e805f",1.15);
  c.beginPath();c.moveTo(-13,11);c.lineTo(14,11);c.lineTo(10,23);c.lineTo(-9,23);c.closePath();
  c.fillStyle="#9b8059";c.fill();c.strokeStyle="#513d2c";c.lineWidth=1;c.stroke();
  oval(c,0,11,13.4,3,"#534332");
  if(load>.01)oval(c,0,12-load*2,11.5*load,1.6+load,"#dec9a1");
  stroke(c,[[-9,18],[-1,20],[10,18]],"#766042",1.4);tradeCut(c,0,18,1.1);c.restore();
}
export function deliveryWire(c,s){
  const r=s.breadrace;
  if(!r)return;
  stroke(c,[[185,335],[193,405],[219,405]],"#67513b",3.2);
  stroke(c,[[153,400],[216,397]],"#8c7050",5.2);
  stroke(c,[[170,399],[168,421]],"#5b4835",4);
  stroke(c,[[188,385],to,from,[571,347]],"#463b2b",2.4);
  stroke(c,[to,from],"#a99570",.85);
  basket(c,skepAt(r),r.filled);
  if(r.stamped && r.filled<1){
    const top=s.props[1].y+15;
    for(let i=0;i<12;i++){
      const phase=(i/12+2.6*r.filled)%1,x=559+Math.sin(i*6.1)*4;
      oval(c,x,top+(360-top)*phase,1.3,.9,"#d5c09a");
    }
  }
}

export function receiptStand(c,tag,r){
  stroke(c,[[684,420],[689,319],[709,319]],"#5c4935",3.4);
  c.fillStyle="#5b4d3a";c.fillRect(tag.x-17,tag.y-13,33,29);
  const open=r?.stamped?1:0;
  stroke(c,[[tag.x-15,tag.y+10],[tag.x-9,tag.y+11-22*open],[tag.x+15,tag.y-8-10*open]],
    "#a78155",3.5);
  tradeCut(c,tag.x+9,tag.y-9-9*open,1.15);
}
