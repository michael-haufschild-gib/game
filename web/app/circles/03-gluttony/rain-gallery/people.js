import { cut } from "../../../cast/shades/paper.js";
import { oval } from "../../../cast/company/drawing.js";

// The bearing at each neck, sleeve, and cuff was measured on this pair's
// original 1774-wide painting. The near palm retains all five fingers.
const paper=[
  {head:[22,0,414,431],torso:[456,0,425,436],knees:[894,52,455,353],
    upper:[1493,0,137,220],cuff:[1491,206,145,125],palm:[1490,310,167,133]},
  {head:[14,447,427,438],torso:[453,446,419,440],knees:[872,531,484,332],
    upper:[1493,448,139,222],cuff:[1491,642,137,163],palm:[1475,776,158,110]},
];

function around(c,from,to,draw){
  c.save();c.translate(...from);
  c.rotate(Math.atan2(to[1]-from[1],to[0]-from[0])-Math.PI/2);
  draw(Math.hypot(to[0]-from[0],to[1]-from[1]));c.restore();
}
function cloth(c,art,part,origin,end,w){
  around(c,origin,end,span=>cut(c,art,1774,part,[-w/2,-.45,w,span+1]));
}
function hand(c,art,row,from,to,far=false){
  const width=far?3.8:4.45;
  around(c,from,to,length=>{
    const wrist=Math.max(.7,length-3.1);
    cut(c,art,1774,row.cuff,[-width*.46,-.4,width*.92,wrist+1]);
    cut(c,art,1774,row.palm,[-width*.59,wrist-.7,width*1.18,length-wrist+1.1]);
  });
}
function backArm(c,art,row,shoulder,grip,dir){
  const elbow=[(shoulder[0]+grip[0])/2-3.9*dir,(shoulder[1]+grip[1])/2+1.7];
  cloth(c,art,row.upper,shoulder,elbow,4.3);hand(c,art,row,elbow,grip,true);
}
function body(c,art,row,j,id){
  const start=id*5,h=j[start],s=j[start+1],eye=j[start+2],heel=j[10+id];
  const toward=id?-1:1,width=id?20.4:23.6;
  // Pin the wet hem and the shoe to the clay while the pelvis takes weight.
  oval(c,heel[0]+1,heel[1]+.3,width*.50,1.35,"rgba(54,44,36,.6)");
  cut(c,art,1774,row.knees,[heel[0]-width*.50,h[1]-1.9,width,heel[1]-h[1]+2.2]);
  backArm(c,art,row,[s[0]-1.6*toward,s[1]+3.6],j[start+3],toward);
  around(c,s,h,length=>cut(c,art,1774,row.torso,[-6.6,-.7,13.2,length+2.7]));
  c.save();c.translate(...eye);
  const lift=(103.5-eye[1])*.021;
  c.rotate(id?-.19+lift*.35:.20-lift*.91);
  cut(c,art,1774,row.head,[-4.7,-5.4,9.4,10.6]);c.restore();
  const shoulder=[s[0]+1.5*toward,s[1]+3.1],elbow=j[12+id];
  cloth(c,art,row.upper,shoulder,elbow,5.05);hand(c,art,row,elbow,j[start+4]);
}
export function callers(c,art,flat){
  const j=Array.from({length:flat.length/2},(_,i)=>[flat[i*2],flat[i*2+1]]);
  body(c,art,paper[1],j,1);body(c,art,paper[0],j,0);
}
