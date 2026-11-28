import { grain,lampGlow,oval,path,rivet,stroke } from "../../../scenery/kit/material.js";
import { wick } from "../../../engine/wicks.js";
export function shape(c,svg,fill,edge,ink){
  const p=new Path2D(svg);path(c,p,fill,edge);if(ink)grain(c,p,ink);
}
export function brass(c,x,y){
  oval(c,x,y+.8,6.4,4.1,"#201e1c");oval(c,x,y,5.7,3.7,"#8b7353");
  stroke(c,[[x-3,y+1],[x+3,y-1]],"#dcc49a",1.1);
}
export function taper(c,x,y){
  lampGlow(c,x,y,54,.45);wick(c,x,y,106,.78);
  stroke(c,[[x,y+2],[x,y+8]],"#d2b890",2);
  oval(c,x,y-1,1.45,3.1,"#ffdda3");
  stroke(c,[[x-4,y+8],[x+4,y+8]],"#a68456",1.4);
}
export function roller(c,x,y,turn){
  c.save();c.translate(x,y);c.rotate(turn);
  oval(c,0,0,7,7,"#302922");oval(c,0,0,5.9,5.9,"#93785b");
  stroke(c,[[-4,0],[4,0]],"#4b4032",1.3);stroke(c,[[0,-4],[0,4]],"#4b4032",1.3);
  rivet(c,0,0,1.6);c.restore();
}
export function ruled(c,x,y,len,marks,amp){
  stroke(c,[[x,y],[x+len,y]],"#9e927e",.5);
  if(!marks.length)return;
  const line=marks.map((a,i)=>[x+len*(i+.5)/40,y-amp*a]);
  stroke(c,line,"#3c302b",1.3);
}
export function stairLatch(c,y,open,ink){
  c.save();c.translate(943,y);
  shape(c,"M-2 3 -3 -23 2 -24 4 3Z","#655443","#a08a67",ink);
  c.translate(0,-17);c.rotate(open?-1.31:.08);
  shape(c,"M-2 -2 14 -4 17 -1 14 2 -3 3Z","#897559","#c3ab81",ink);
  rivet(c,0,0,1.7);c.restore();
  if(open==="wedge")stroke(c,[[940,y-27],[946,y-32]],"#b49c76",2.2);
}
