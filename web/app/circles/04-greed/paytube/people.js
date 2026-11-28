import { performer } from "../../../engine/performers.js";
import { stroke,oval } from "../../../cast/company/drawing.js";
import { sleeve } from "../../../cast/ensemble/sleeve.js";
import { brass,candle,fabric,paper,shape,round } from "./material.js";

const lower=x=>377+46*Math.max(0,Math.min(1,(x-181)/92));
function joint(a,b,sign){
  const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1;
  const bend=sign*Math.sqrt(Math.max(1,16.5**2-d*d/4));
  return [(a[0]+b[0])*.5-dy/d*bend,(a[1]+b[1])*.5+dx/d*bend];
}
function arm(c,a,b,near,role){
  const bend=joint(a,b,near?1:-1);
  const stock=fabric(role+"-coat"),cloth=role==="leda"?"#626046":"#706457";
  sleeve(c,stock,a,bend,[3.7,2.9],cloth);
  const end=bend.map((v,i)=>v+(b[i]-v)*.74);
  sleeve(c,stock,bend,end,[2.9,1.8],cloth);stroke(c,[end,b],"#ac886a",2.9);
  oval(c,...b,2.6,1.65,"#c9a381");
}
function legs(c,hip,travel,soles){
  for(const [i,offset] of [-6,5].entries()){
    const heel=soles?.[i]??[offset+Math.sin(travel+Math.PI*i)*3.1,Math.min(0,-Math.sin(travel+i*Math.PI)*2.4)];
    const thigh=[offset*.3,hip];stroke(c,[thigh,joint(thigh,heel,i?1:-1),heel],i?"#5e4d43":"#403832",4.5);
    stroke(c,[heel,[heel[0]+4.8,heel[1]+.1]],"#312f2c",3.6);
  }
}
function belt(c,p,s){
  const u=s.unbuckled;
  const pos=x=>-26+Math.cos((x-5)*.10)*4+p.dip*.4;
  c.save();c.translate(21*u,-u*5);
  stroke(c,[[-11,pos(-11)],[3,pos(3)],[16,pos(16)]],"#976b46",3.6);
  for(let i=29;i>=0;i--){
    const layer=Math.floor(i/10),x=-9+(i%10)*2.9-.8*layer,y=pos(x)+(i%3)*.85-layer*4.35;
    const depth=4.3+(i%4)*.85;
    oval(c,x,y+3,2.35,depth,["#7a5131","#886741","#554932"][layer]);
    stroke(c,[[x-1.5,y],[x+.15,y-.6],[x+1.7,y+.1]],"#d4ab6b",.8);
    stroke(c,[[x-.25,y+2],[x+.5,y+depth+1]],"#ae8a51",.68);
  }
  brass(c,[[9-12*u,-51+25*u],[0,-39+13*u],[1,-29]],1.55);c.restore();
}
function face(c,role,y,a){
  c.save();c.translate(0,y);c.rotate(a);
  if(role==="sera")c.scale(-1,1);
  if(!paper(c,role+"-head",[-8,-16,17,19])){
    shape(c,[[-7,-9],[-5,-16],[4,-15],[6,-10],[10,-8],[5,-6],[3,0],[-3,0]],"#c6a785","#6d5551");
  }
  c.restore();
}
function apron(c,role,s){
  c.save();
  if(role==="sera"){
    c.beginPath();c.rect(-14,-56,30,50);
    c.moveTo(-6,-11);c.lineTo(-2,-25);c.lineTo(1,-21);c.lineTo(3,-11);c.closePath();c.clip("evenodd");
  }
  if(!paper(c,role+"-coat",[-11,-54,23,46])){
    shape(c,[[-7,-52],[6,-53],[7,-34],[12,-10],[-10,-9],[-6,-35]],role==="leda"?"#4d5041":"#927e54","#86755c");
  }
  c.restore();
  if(role==="sera"){
    stroke(c,[[-6,-11],[-2,-25],[1,-21],[3,-11]],"#493930",1.6);
    stroke(c,[[-4,-16],[-1,-18],[1,-16]],s.lit||s.ending===2?"#e4b575":"#968367",.9);
  }
}
function person(c,role,p,s){
  c.save();c.translate(p.x,p.y);c.scale(p.face*p.scale,p.scale);
  oval(c,0,.6,12,1.55,"rgba(27,18,15,.48)");legs(c,-28+p.dip,p.walk,p.soles);
  c.translate(p.lean,p.dip);
  arm(c,[-4,-49],p.far,false,role);
  apron(c,role,s);
  if(role==="leda")belt(c,p,s);
  if(role==="sera"&&p.far[1]>-24)oval(c,...p.far,2.9,2.0,"#bb9c78");
  face(c,role,-54,p.head);arm(c,[3,-49],p.hand,true,role);
  if(role==="sera"&&s.ending===2)candle(c,p.hand[0],p.hand[1]-3,s.flame,true);
  if(role==="sera"&&s.ending===1)round(c,{x:p.hand[0],y:p.hand[1]+1},0);
  c.restore();
}
function play(c,role,p,s){
  performer(c,p.x,p.y,p.scale,ctx=>person(ctx,role,p,s));
}
export function cashier(c,r,s){
  const t=r.reducedMotion?0:r.time??0;
  const u=s.unbuckled,load=(1-u)*(6.3+s.metal*3.9),deep=Math.sin(t*.60)*.8;
  const near=(state,x)=>[1,4].includes(state)?Math.max(0,1-Math.abs(x-738)/62):0;
  const reach=Math.max(near(s.copperState,s.copperX),near(s.tinState,s.tinX));
  const lean=1.2+load*.29,dip=load*.63,rest=[12+u*11,-28-u*(s.ending===2?8:3)+deep];
  const destination=[(768-738)/1.30-lean,(369-423)/1.30-dip];
  const hand=rest.map((v,i)=>v+(destination[i]-v)*reach);
  const p={x:768,y:423,scale:1.30,face:-1,walk:deep*.19,lean,dip,
    head:-.06+load*.031-.23*reach,far:[-5+9*u,-31-load],hand};
  shape(c,[[730,374],[765,369],[765,393],[729,395]],"#3c342c","#79684f");
  shape(c,[[726,375],[765,367],[769,370],[729,380]],"#68533b","#a59071");
  shape(c,[[725,393],[765,391],[765,396],[727,399]],"#574537","#aa8961");
  for(let i=0;i<5;i++)oval(c,729+i*7,392,1.5,1.1,"#302b28");
  if(s.boxLight>.03){
    shape(c,[[742,368],[763,361],[762,364],[733,394],[728,394]],"rgba(240,189,100,"+s.boxLight*.17+")");
    stroke(c,[[728,393],[749,391],[762,391]],"rgba(243,201,129,"+s.boxLight*.75+")",1.3);
  }
  play(c,"leda",p,s);
}
export function tender(c,r,s){
  if(s.departing>=.99)return;
  const t=r.reducedMotion?0:r.time??0,leave=Math.max(0,(s.departing-.23)/.77),x=233+leave*52,y=lower(x);
  const check=Math.sin(t*.9)*.5+s.wood*1.6-s.metal*.8,walk=s.departing*12;
  const shield=r.showMara&&!s.account?Math.max(0,1-Math.abs(r.actorX-x)/160):0;
  const p={x,y,scale:1.17,face:-1,walk,lean:1.6,dip:2.5+.5*check,head:s.account ? .18 : .29,
    far:[-8+shield*6,-32+13*shield+check],hand:[(x-213)/1.17-1.6,(360-y)/1.17-2.5]};
  if(s.ending){
    const release=Math.min(1,leave*6),down=8*Math.min(1,s.departing/.22);
    const near=[(x-213)/1.17-1.6,(360+down-y)/1.17-p.dip];
    p.hand=near.map((v,i)=>v+([11,-33+Math.sin(walk)*2.5][i]-v)*release);
  }
  play(c,"sera",p,s);
}
export function landingTender(c,r,s){
  const t=r.reducedMotion?0:r.time??0;
  const grip=Math.min(1,s.stepDown*5,Math.max(0,(.71-s.stepDown)*10));
  const back=Math.max(0,(s.stepDown-.65)/.35)*60;
  const soles=[-6,5].map((home,i)=>{
    const u=back/24+i*.5,part=u%1,shift=Math.max(0,(part-.5)*2);
    const sole=home+(part-shift)*24-i*12;
    return [sole/1.16,-Math.sin(Math.PI*shift)*3];
  });
  const hand=[-6+grip*25,-34+grip*1.5-Math.sin(t*.49)*(1-grip)];
  const p={x:733-back,y:423,scale:1.16,face:1,walk:0,soles,lean:1.8,dip:4,head:.32-.22*grip,far:[-5,-24],hand};
  play(c,"sera",p,{...s,ending:0});
}
