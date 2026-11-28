import { rivet,stroke } from "../../../scenery/kit/material.js";
import { rope,timber } from "../../../scenery/kit/workshop.js";
import { atSewingRest } from "./company.js";
import { brass,roller,ruled,shape,stairLatch,taper } from "./hardware.js";
function boards(c,ink){
  const a=[[746,424],[801,364],[917,364],[951,424]];
  for(let i=1;i<a.length;i++)timber(c,a[i-1],a[i],6.6,ink);
  for(const x of [799,856,916])timber(c,[x,365],[x,423],5.2,ink);
  for(const x of [747,773,799])timber(c,[x,420-(x-747)*1.11],[x,396-(x-747)*1.11],2.8,ink);
  rope(c,[[746,395],[777,363],[798,339]],1.35);
  timber(c,[773,364],[794,364],3.9,ink);timber(c,[782,364],[782,380],3,ink);
}
function leaf(c,s,ink){
  const hinge=835,lip=hinge+9+53*Math.sin(s.swing),jaw=hinge+9+53*Math.sin(1.14-.72*s.stop);
  shape(c,"M839 232 859 229 861 315 839 319Z","#47392e","#78624d",ink);
  shape(c,`M835 235 L${lip+2} ${231+4*s.swing} ${lip+2} ${312+3*s.swing} 835 319Z`,"#654939","#9d7b59",ink);
  for(const y of [251,297])stroke(c,[[835,y],[lip,y-4*Math.sin(s.swing)]],"#302824",2.2);
  rope(c,[[jaw,316],[jaw+3,323],[809,338],[800+62*s.stop,347]],1.12);
  stroke(c,[[jaw-2,316],[jaw+2,319],[jaw+6,317]],"#ab987b",5);
  const x=lip+2;
  shape(c,`M${x-3} 279 l15 -2 0 18 -11 3 -4 -3Z`,"#c2ae87","#8f7c60",ink);
  const pts=[[x+9,277],[x+12,281],[x+7,282]];
  stroke(c,pts,"#654939",1.1);
  for(let i=0;i<3;i++)stroke(c,[[x,285+i*3],[x+7,284+i*3]],"#71634f",.65);
  rope(c,[[x,302],[845,327],[861+61*s.pull,332]],1.6);
}
function slips(c,r,ink){
  const s=r.promptwalk,p=r.props.find(item=>item.kind===1902);
  shape(c,"M856 254 914 252 914 270 857 272Z","#c8b48f","#755e45",ink);
  ruled(c,859,265,52,s.page,7.5);roller(c,855,262,s.pull*5);roller(c,915,260,s.pull*5);
  if(!p?.visible)return;
  c.save();c.translate(p.x,p.y);
  shape(c,"M-8 -4 7 -5 8 4 -5 6 -9 3Z","#d1b990","#6e5b48",ink);
  stroke(c,[[-5,0],[-2,-1],[-.5,1],[1,-2],[3,1],[5,0]],"#544031",.9);
  c.restore();
}
function rails(c,s,ink){
  timber(c,[793,347],[868,347],3.7,ink);
  for(const x of [798,864])rivet(c,x,347,1.5);
  const x=800+62*s.stop;shape(c,`M${x-8} 342 l14 0 2 6 -4 5 -12 -1Z`,"#927552","#c7ab80",ink);
  stroke(c,[[x-5,343],[x+4,343]],"#cebea0",2.5);
  const p=861+61*s.pull;
  timber(c,[853,332],[932,332],3.2,ink);
  stroke(c,[[p-7,335],[p+6,329]],"#bda984",5);stroke(c,[[p-6,334],[p+5,330]],"#796043",3.1);
}
export function balcony(c,r,ink){
  const s=r.promptwalk;boards(c,ink);leaf(c,s,ink);
  taper(c,819,272);if(!s.departed)atSewingRest(c,r);
  brass(c,805,303);
  if(!s.departed)stroke(c,[[903,304],[911,307]],s.cuff===1?"#8e7155":"#d3bea0",5);
  rope(c,[[851,262],[849,323],[917,326],[939,344],[945,395]],1.35);
  for(const x of [870,892])stroke(c,[[x,324],[x+3,327]],"#b46546",1.5);
  stairLatch(c,409,s.cuff||s.prior&&"wedge",ink);
  rails(c,s,ink);slips(c,r,ink);
}
