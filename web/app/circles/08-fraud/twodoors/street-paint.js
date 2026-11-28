import { stroke,oval } from "../../../cast/company/drawing.js";
import { cut,note,patch,sigil,wood } from "./paper.js";
function fold(c,x,s,i){
  const u=i?s.blueFold:s.redFold,opening=i?1-u:u;
  note(c,x-19,343,37,27);
  for(let j=0;j<3;j++)stroke(c,[[x-13+j*10,345],[x-12+j*10,367]],"#9b8765",.72);
  const px=x-20+40*u;
  patch(c,[[x+(i?-19:19),346],[px,341],[px,360],[x+(i?-19:19),366]],opening>.5?"#a28e73":"#cfb78c","#79664c");
  if(opening>.40)sigil(c,x+(i?9:-8),359,i,Math.min(1.1,opening));
  oval(c,px,342,3.5,2.6,"#bd9d6d");
}
function slot(c,x,y,s,i){
  wood(c,x-14,y-3,28,5);
  stroke(c,[[x-10,y],[x+9,y-.7]],"#302d27",2.2);
  if(s.posts&(1<<i)){note(c,x-8,y-7,16,10);sigil(c,x,y-6,i,.78);}
  else if(s.carried&&!s.posts){const side=31;note(c,x+side-7,365,16,12);sigil(c,x+side,370,s.outward,.78);}
}
export function doorway(c,r,s){
  const i=Number(r.scene===54),x=i?86:868;
  const name=i?"blue-door":"red-door";
  if(!cut(c,name,x-35,287,70,136)){wood(c,x-34,287,68,136);wood(c,x-22,320,45,99);}
  fold(c,x,s,i);
  const bearing=x+(i?11:-10);
  wood(c,bearing-10,369,20,7);
  c.save();c.beginPath();c.rect(bearing-9,368,18,5);c.clip();sigil(c,bearing,373,i,1.2);c.restore();
  slot(c,i?82:872,i?386:390,s,i);
  const p=r.props.find(o=>o.kind===(i?3204:3201));
  if(p){wood(c,p.x-10,p.y-4,20,6);sigil(c,p.x,p.y-1,i);}
  if(s.marks&(1<<i))sigil(c,x+(i?11:-10),372,i);
}
