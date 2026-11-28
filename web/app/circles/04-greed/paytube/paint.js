import { oval,stroke } from "../../../cast/company/drawing.js";
import { brass,candle,cup,earnedDish,light,paper,round,shape } from "./material.js";
import { cashier,landingTender,tender } from "./people.js";
import { descendingWorker,jamb } from "./landing.js";

function timbrel(c,points){
  stroke(c,points,"#372b26",5.7);stroke(c,points,"#88674d",4.1);stroke(c,points.map(([x,y])=>[x,y-1.3]),"#c4a17a",1.05);
}
function pursePull(c,s){
  const u=s.unbuckled,kick=s.metal*6;
  const weighted=[s.beltX,s.beltY];
  const strap=[weighted,[752,356+u*9],[847,350+u*6+kick*.55],[948,354+u*6],[1009,351],[1025,405-kick*.75]];
  stroke(c,strap,"#302a26",4.6);stroke(c,strap,"#987957",2.4);
  stroke(c,strap.map(([x,y])=>[x-.4,y-.7]),"#b4976a",.85);
  for(const [x,y] of [[752,356],[1009,351]]){
    oval(c,x,y,4.7,4.7,"#594a3b");oval(c,x,y,2.6,2.6,"#ada181");
  }
}
function underRail(c,s,scene){
  const origin=scene===26?960:0;
  c.save();c.translate(-origin,0);
  timbrel(c,[[648,402],[667,402],[677,411]]);
  timbrel(c,[[738,369],[826,384],[850,388],[994,404],[1025,406]]);
  timbrel(c,[[850,388],[937,403],[995,413]]);
  pursePull(c,s);
  const ret=[[738,365],[850,360],[965,374],[1057,381]];
  stroke(c,ret,"#b29369",1.4);stroke(c,ret.map(([x,y])=>[x,y+3.8]),"#6d5945",1.2);
  for(const [x,y] of [[745,372],[825,388],[890,397],[949,405],[1005,406]]){
    brass(c,[[x-3,y-5],[x-3,y+2],[x+2,y+3],[x+2,y-4]],.8);
    stroke(c,[[x,y+3],[x-5,y+15]],"#5c4a3b",2);
  }
  stroke(c,[[825,383],[844,377+s.dip*10],[851,384+s.dip*8]],"#ccad77",2.3);
  brass(c,[[833,382+s.dip*7],[842,361],[963,361],[978,367+s.wood*8]],1.3);
  for(const [x,y] of [[842,361],[963,361]])oval(c,x,y,1.6,1.6,"#533e2d");
  c.restore();
}
function receiver(c,s){
  if(!paper(c,"desk",[-2,335,106,85]))
    shape(c,[[0,345],[98,345],[101,419],[94,418],[91,364],[10,363],[8,421],[2,422]],"#544d39","#b29872");
  const a=s.wood*8,b=s.metal*6;
  shape(c,[[10,365],[23,364],[22,370+a],[12,372+a]],"#8c7354","#c9a373");
  brass(c,[[20,369+a],[29,371+a],[36,379+a]],1.3);
  cup(c,35,414+s.reject*3,7);cup(c,65,407,8.5);
  brass(c,[[66,408],[74,400-b],[82,396-b]],1.25);
  shape(c,[[32,377],[77,377],[77,385],[32,385]],"#c4ac85","#8c785e");
  if(s.impressions&1)stroke(c,[[65,379],[70,377],[72,382]],"#75442d",1.2);
  if(s.impressions&2)stroke(c,[[36,381],[39,377],[46,381]],"#5c4b3d",1.2);
  stroke(c,[[82,396-b],[73,379+b*.5]],"#494039",1.25);
  stroke(c,[[36,379+a],[37,380+a*.4]],"#494039",1.3);
  brass(c,[[208,374],[208,369],[213,369],[217,365]],1.5);
  brass(c,[[9,397],[9,409],[15,410]],1.1);
}
function landing(c,r,s){
  if(!s.landing)return;
  paper(c,"cabinet",[681,351,58,72]);descendingWorker(c,r,s);landingTender(c,r,s);
  if(s.ending===1){
    shape(c,[[708,380],[767,385],[781,385],[766,388]],"rgba(225,179,98,.22)");
    candle(c,707,386,1,false);cup(c,725,387,5);if(s.lit)light(c,725,383,.8);
    const p=r.props.find(o=>o.kind===2714&&o.visible);
    if(p){stroke(c,[[p.x-5,p.y+3],[p.x+4,p.y-2]],"#bfa578",1.8);light(c,p.x+4,p.y-2,.63);}
  }else{
    const angle=s.beam,x=772-angle*22,y=386+angle*36;
    shape(c,[[720,380],[x+6,y-1],[x-6,y+1],[719,384]],"rgba(236,188,101,.22)");
    candle(c,720,386,1,true);
    brass(c,[[720,385],[725+angle*29,387-angle*8]],2);
  }
  if(s.lit&&(s.ending===1||s.beam>.7)){
    stroke(c,[[742,422],[750,422],[759,421]],"rgba(230,184,112,.72)",1.5);
    if(s.ending===1)shape(c,[[725,379],[756,419],[744,422]],"rgba(237,180,99,.15)");
  }
}
function objects(c,r,s){
  for(const p of r.props.filter(p=>p.visible && p.kind>=2700&&p.kind<2714)){
    switch(p.kind){
      case 2700:case 2701:round(c,p,p.kind-2700);break;
      case 2702:brass(c,[[p.x-6,p.y-3],[p.x-5,p.y+3],[p.x+7,p.y+3]],2);break;
      case 2703:shape(c,[[p.x-5,p.y-4],[p.x+4,p.y-6],[p.x+6,p.y+2],[p.x-3,p.y+(s.pad===3?10:4)]],"#665b4d","#b09b78");break;
      case 2704:cup(c,p.x,p.y,6);break;
      case 2708:earnedDish(c,p,s);break;
      case 2709:candle(c,p.x,p.y,s.flame,s.hood);break;
      case 2710:brass(c,[[p.x-5,p.y+4],[p.x-4,p.y-7],[p.x,p.y-10],[p.x+4,p.y-7],[p.x+5,p.y+4]],1.4);break;
      case 2711:light(c,p.x,p.y,1);break;
      default:break;
    }
  }
}
function boxWindow(c,s){
  shape(c,[[105,349],[107,311],[158,308],[162,349]],"#483d33","#8a795e");
  stroke(c,[[110,343],[159,342]],"#7f715d",2.2);
  if(s.boxLight>.03){
    const glow=c.createRadialGradient(128,340,0,128,340,32);
    glow.addColorStop(0,"rgba(220,147,65,"+s.boxLight*.32+")");glow.addColorStop(1,"rgba(210,128,54,0)");
    c.fillStyle=glow;c.fillRect(99,309,62,46);
  }
}
export function drawPayTube(c,r){
  const s=r.paytube;
  if(!s)return;
  if(r.scene===29){landing(c,r,s);return;}
  if(r.scene===26){receiver(c,s);boxWindow(c,s);}
  underRail(c,s,r.scene);
  if(r.scene===25)cashier(c,r,s);
  else {tender(c,r,s);jamb(c,s);}
  objects(c,r,s);
}
