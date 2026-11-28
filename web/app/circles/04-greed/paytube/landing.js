import { performer } from "../../../engine/performers.js";
import { oval,stroke } from "../../../cast/company/drawing.js";
import { sleeve } from "../../../cast/ensemble/sleeve.js";
import { brass,fabric,paper,shape } from "./material.js";

// The west lip at 761 stands thirty-six pixels above the landing.
// The back foot stays on it until the front sole has taken the load.
const marks=[
  [0,779,358,770,387,787,387],
  [.19,777,359,764,386,787,387],
  [.42,771,366,752,423,787,387],
  [.61,760,379,752,423,771,387],
  [.72,749,389,752,423,735,418],
  [.75,744,390,752,423,733,423],
  [.82,730,388,716,418,733,423],
  [.86,722,391,710,423,733,423],
  [.92,713,388,710,423,698,417],
  [.95,707,391,710,423,690,423],
  [1,703,400,710,423,690,423],
];
function positions(u){
  const upper=marks.findIndex((row,i)=>i&&u<=row[0]);
  if(upper<1)return marks.at(-1).slice(1);
  const a=marks[upper-1],b=marks[upper],f=(u-a[0])/(b[0]-a[0]);
  return a.slice(1).map((v,i)=>v+(b[i+1]-v)*f);
}
function joint(a,b,length,bend){
  const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1;
  const pull=bend*Math.sqrt(Math.max(0,length*length-d*d/4));
  return [(a[0]+b[0])/2-dy/d*pull,(a[1]+b[1])/2+dx/d*pull];
}
function leg(c,hip,sole,near){
  const knee=joint(hip,sole,21,1),apron=fabric("miller-coat");
  sleeve(c,apron,hip,knee,[4.6,3.2],near?"#736345":"#514735");
  sleeve(c,apron,knee,sole,[2.9,1.9],near?"#93816a":"#665a47");
  shape(c,[[sole[0]-2.3,sole[1]-4],[sole[0]+2,sole[1]-3],[sole[0]+2,sole[1]+.4],
    [sole[0]-7,sole[1]+.1],[sole[0]-7.6,sole[1]-1.6],[sole[0]-3.5,sole[1]-2.1]],"#413a31","#79694f");
}
function burden(c,x,y,u){
  const put=Math.max(0,(u-.92)/.08),cx=x-4*put,cy=y+(427-y)*put;
  const sack=[[cx+2,cy-26],[cx+10,cy-37],[cx+22,cy-31],[cx+28,cy-10],[cx+19,cy-4],[cx+8,cy-8]];
  if(!paper(c,"meal-sack",[cx+2,cy-37,30,33])){
    shape(c,sack,"#9d8b65","#c6b68c");
    stroke(c,[[cx+4,cy-22],[cx+13,cy-18],[cx+18,cy-8]],"#d0c097",1.7);
  }
  const elbow=joint([x+4,y-19],[cx+9,cy-26],16,-1);
  const coat=fabric("miller-coat");
  sleeve(c,coat,[x+4,y-19],elbow,[3.8,2.8],"#705c49");
  sleeve(c,coat,elbow,[cx+9,cy-26],[2.8,1.8],"#816c52");
  oval(c,cx+9,cy-26,2.2,1.9,"#bc9a75");
}
function labourer(c,r,s,points){
  const [x,y,ax,ay,bx,by]=points,t=r.reducedMotion?0:r.time??0;
  const lean=4+Math.sin(Math.PI*s.stepDown)*5,head=[x-lean-3,y-29];
  const hand=[x-12,y-13],grip=Math.min(1,s.stepDown*5,Math.max(0,(.85-s.stepDown)*8));
  const wrist=hand.map((v,i)=>v+([757,390][i]-v)*grip);
  leg(c,[x+3,y],[bx,by-1],false);leg(c,[x-1,y],[ax,ay-1],true);
  if(!paper(c,"miller-coat",[x-lean-8,y-25,22,31])){
    shape(c,[[x-lean-7,y-24],[x+9,y-20],[x+10,y+3],[x+1,y+7],[x-6,y+2]],"#665347","#ac9575");
  }
  burden(c,x,y,s.stepDown);
  const shoulder=[x-lean-5,y-19];
  const elbow=joint(shoulder,wrist,16,-1);
  const coat=fabric("miller-coat");
  sleeve(c,coat,shoulder,elbow,[3.7,2.9],"#6b5847");sleeve(c,coat,elbow,wrist,[2.8,1.8],"#92755b");
  oval(c,...wrist,2.7,1.9,"#d0b087");
  if(!paper(c,"miller-head",[head[0]-8,head[1]-9,16,18])){
    oval(c,...head,5,7,"#b49b76");
    stroke(c,[[head[0]-6,head[1]-2],[head[0]-1,head[1]-6],[head[0]+4,head[1]-5]],"#51453a",3.7);
  }
  if(!s.lit)stroke(c,[[ax-4,ay-1],[ax-7-Math.sin(t*.7),ay]],"#9c896a",1.1);
}
export function descendingWorker(c,r,s){
  const p=positions(s.stepDown);
  performer(c,p[0],p[1]+32,1.3,surface=>labourer(surface,r,s,p));
}
export function jamb(c,s){
  if(s.departing<=0)return;
  shape(c,[[272,423],[273,335],[282,328],[282,423]],"#40372f","#705d46");
  shape(c,[[281,423],[282,333],[297,329],[298,423]],"#2f2925");
  brass(c,[[274,367],[277,368],[277,377]],.9);
}
